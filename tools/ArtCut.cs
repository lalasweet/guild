// ArtCut.cs — 나노바나나 시트 자르기 도구 (tools/cut_battle_art.ps1 이 Add-Type 으로 불러 씀)
// 마젠타 칸 구분선 찾기 · 검은 테두리 다듬기 · 배경색 지우기 · 면적 평균 축소 · 좌우 반전
using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Runtime.InteropServices;

public class Px {
  public int W, H; public int[] D;   // ARGB
  public Px(int w, int h) { W = w; H = h; D = new int[w * h]; }
  public static Px Load(string path) {
    using (var b0 = new Bitmap(path)) {
      var b = new Bitmap(b0.Width, b0.Height, PixelFormat.Format32bppArgb);
      using (var g = Graphics.FromImage(b)) g.DrawImage(b0, 0, 0, b0.Width, b0.Height);
      var p = new Px(b.Width, b.Height);
      var bd = b.LockBits(new Rectangle(0, 0, b.Width, b.Height), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
      Marshal.Copy(bd.Scan0, p.D, 0, p.D.Length); b.UnlockBits(bd); b.Dispose();
      return p;
    }
  }
  public void Save(string path) {
    var b = new Bitmap(W, H, PixelFormat.Format32bppArgb);
    var bd = b.LockBits(new Rectangle(0, 0, W, H), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
    Marshal.Copy(D, 0, bd.Scan0, D.Length); b.UnlockBits(bd);
    b.Save(path, ImageFormat.Png); b.Dispose();
  }
  static int R(int c) { return (c >> 16) & 255; } static int G(int c) { return (c >> 8) & 255; } static int B(int c) { return c & 255; } static int A(int c) { return (c >> 24) & 255; }
  public static bool Magenta(int c) { return R(c) > 170 && B(c) > 170 && G(c) < 110; }
  static bool Dark(int c) { return Math.Max(R(c), Math.Max(G(c), B(c))) < 75; }

  // 칸 구분: 거의 전부 밝은 마젠타인 줄을 경계로 나눈 구간 [시작, 끝) 목록 (axis 0 = 세로줄(x), 1 = 가로줄(y))
  public List<int[]> Spans(int axis, int x0, int y0, int x1, int y1, double frac, int minLen) {
    var res = new List<int[]>(); int n = axis == 0 ? x1 - x0 : y1 - y0; int start = -1;
    for (int i = 0; i <= n; i++) {
      bool sep = true;
      if (i < n) {
        int cnt = 0, tot = 0;
        if (axis == 0) { int x = x0 + i; for (int y = y0; y < y1; y += 2) { tot++; if (Magenta(D[y * W + x])) cnt++; } }
        else { int y = y0 + i; for (int x = x0; x < x1; x += 2) { tot++; if (Magenta(D[y * W + x])) cnt++; } }
        sep = cnt >= tot * frac;
      }
      if (!sep && start < 0) start = i;
      if (sep && start >= 0) { if (i - start >= minLen) res.Add(new int[] { (axis == 0 ? x0 : y0) + start, (axis == 0 ? x0 : y0) + i }); start = -1; }
    }
    return res;
  }
  double EdgeFrac(int x0, int y0, int x1, int y1, int side, Func<int, bool> f) {
    int cnt = 0, tot = 0;
    if (side == 0 || side == 1) { int y = side == 0 ? y0 : y1 - 1; for (int x = x0; x < x1; x++) { tot++; if (f(D[y * W + x])) cnt++; } }
    else { int x = side == 2 ? x0 : x1 - 1; for (int y = y0; y < y1; y++) { tot++; if (f(D[y * W + x])) cnt++; } }
    return tot == 0 ? 0 : (double)cnt / tot;
  }
  // 바깥의 검은 테두리·마젠타 줄을 벗겨 낸 사각형 {x0,y0,x1,y1}
  public int[] Trim(int x0, int y0, int x1, int y1, int extra, double frac, int maxK) {
    Func<int, bool> junk = c => Dark(c) || Magenta(c);
    for (int k = 0; k < maxK && EdgeFrac(x0, y0, x1, y1, 0, junk) > frac; k++) y0++;
    for (int k = 0; k < maxK && EdgeFrac(x0, y0, x1, y1, 1, junk) > frac; k++) y1--;
    for (int k = 0; k < maxK && EdgeFrac(x0, y0, x1, y1, 2, junk) > frac; k++) x0++;
    for (int k = 0; k < maxK && EdgeFrac(x0, y0, x1, y1, 3, junk) > frac; k++) x1--;
    return new int[] { x0 + extra, y0 + extra, x1 - extra, y1 - extra };
  }
  // 칸 안의 검은 테두리 직선 지우기 (세로·가로로 frac 이상 어두운 줄 ± pad 픽셀을 투명하게) — Key 다음에 부름
  public void EraseFrameLines(double frac, int pad) {
    var cols = new List<int>(); var rows = new List<int>();
    for (int x = 0; x < W; x++) { if (x > W * 0.12 && x < W * 0.88) continue; int n = 0; for (int y = 0; y < H; y++) if (A(D[y * W + x]) > 0 && Dark(D[y * W + x])) n++; if (n >= H * frac) cols.Add(x); }   // 칸 가장자리 12% 안의 줄만 (몬스터 몸통 보호)
    for (int y = 0; y < H; y++) { if (y > H * 0.12 && y < H * 0.88) continue; int n = 0; for (int x = 0; x < W; x++) if (A(D[y * W + x]) > 0 && Dark(D[y * W + x])) n++; if (n >= W * frac) rows.Add(y); }
    foreach (int cx in cols) for (int x = Math.Max(0, cx - pad); x <= Math.Min(W - 1, cx + pad); x++) for (int y = 0; y < H; y++) D[y * W + x] = 0;
    foreach (int cy in rows) for (int y = Math.Max(0, cy - pad); y <= Math.Min(H - 1, cy + pad); y++) for (int x = 0; x < W; x++) D[y * W + x] = 0;
    // 테두리 바깥쪽(칸 가장자리 ~ 테두리) 찌꺼기도 비움
    int l = -1, r = W, t = -1, b = H;
    foreach (int cx in cols) { if (cx < W / 4) l = Math.Max(l, cx + pad); if (cx > W * 3 / 4) r = Math.Min(r, cx - pad); }
    foreach (int cy in rows) { if (cy < H / 4) t = Math.Max(t, cy + pad); if (cy > H * 3 / 4) b = Math.Min(b, cy - pad); }
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) if (x <= l || x >= r || y <= t || y >= b) D[y * W + x] = 0;
  }
  public Px Crop(int x0, int y0, int x1, int y1) {
    var p = new Px(x1 - x0, y1 - y0);
    for (int y = 0; y < p.H; y++) Array.Copy(D, (y0 + y) * W + x0, p.D, y * p.W, p.W);
    return p;
  }
  // 가운데 기준으로 비율 맞춰 자르기 (aspect = 가로/세로)
  public Px CropAspect(double aspect) {
    int w = W, h = H;
    if ((double)w / h > aspect) w = (int)Math.Round(h * aspect); else h = (int)Math.Round(w / aspect);
    int x0 = (W - w) / 2, y0 = (H - h) / 2;
    return Crop(x0, y0, x0 + w, y0 + h);
  }
  // 테두리 픽셀의 중앙값 = 배경색 → 가까운 색은 투명 (tol 안은 완전 투명, tol~tol*1.5 는 반투명 + 마젠타 빼기)
  public int BgColor() {
    var rs = new List<int>(); var gs = new List<int>(); var bs = new List<int>();
    int m = Math.Max(2, Math.Min(W, H) / 40);
    for (int x = 0; x < W; x += 3) for (int k = 0; k < m; k++) { Add(D[k * W + x], rs, gs, bs); Add(D[(H - 1 - k) * W + x], rs, gs, bs); }
    for (int y = 0; y < H; y += 3) for (int k = 0; k < m; k++) { Add(D[y * W + k], rs, gs, bs); Add(D[y * W + W - 1 - k], rs, gs, bs); }
    rs.Sort(); gs.Sort(); bs.Sort();
    return (255 << 24) | (rs[rs.Count / 2] << 16) | (gs[gs.Count / 2] << 8) | bs[bs.Count / 2];
  }
  static void Add(int c, List<int> r, List<int> g, List<int> b) { r.Add(R(c)); g.Add(G(c)); b.Add(B(c)); }
  public void Key(double tol) {
    int bg = BgColor(); int br = R(bg), bgg = G(bg), bb = B(bg);
    for (int i = 0; i < D.Length; i++) {
      int c = D[i]; int r = R(c), g = G(c), b = B(c);
      double d = Math.Sqrt((r - br) * (r - br) + (g - bgg) * (g - bgg) + (b - bb) * (b - bb));
      bool mag = r > 200 && b > 200 && g < 80;   // 순수 마젠타 계열은 무조건 배경
      if (d < tol || mag) { D[i] = 0; continue; }
      if (d < tol * 1.5) {
        double a = (d - tol) / (tol * 0.5);
        // 마젠타 번짐 줄이기: 초록 기준으로 빨강·파랑을 당김
        int lim = g + 40; if (r > lim && b > lim) { r = (int)(lim + (r - lim) * a); b = (int)(lim + (b - lim) * a); }
        D[i] = ((int)(255 * a) << 24) | (r << 16) | (g << 8) | b;
      }
    }
  }
  // (x, y) 에서 이어진 불투명 덩어리 지우기
  public void EraseBlob(int sx, int sy) {
    if (A(D[sy * W + sx]) == 0) { // 가까운 불투명 픽셀 찾기
      bool found = false;
      for (int r = 1; r < 60 && !found; r++) for (int dy = -r; dy <= r && !found; dy++) for (int dx = -r; dx <= r && !found; dx++) {
        int x = sx + dx, y = sy + dy; if (x < 0 || y < 0 || x >= W || y >= H) continue;
        if (A(D[y * W + x]) > 0) { sx = x; sy = y; found = true; }
      }
      if (!found) return;
    }
    var st = new Stack<int>(); st.Push(sy * W + sx);
    while (st.Count > 0) {
      int i = st.Pop(); if (A(D[i]) == 0) continue; D[i] = 0;
      int x = i % W, y = i / W;
      if (x > 0) st.Push(i - 1); if (x < W - 1) st.Push(i + 1); if (y > 0) st.Push(i - W); if (y < H - 1) st.Push(i + W);
    }
  }
  // 작은 조각(전체 불투명 픽셀의 frac 미만, 가장 큰 덩어리와 멀리 떨어진 것)은 남겨 둠 — 반짝이 보존. 이 함수는 bbox 만 계산
  public int[] AlphaBox(int minA) {
    int x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) if (A(D[y * W + x]) > minA) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return new int[] { 0, 0, W, H };
    return new int[] { x0, y0, x1 + 1, y1 + 1 };
  }
  public Px FlipH() { var p = new Px(W, H); for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) p.D[y * W + x] = D[y * W + W - 1 - x]; return p; }
  // 면적 평균 축소 (알파 곱해서 평균)
  public Px Resize(int nw, int nh) {
    var p = new Px(nw, nh); double sx = (double)W / nw, sy = (double)H / nh;
    for (int y = 0; y < nh; y++) {
      double fy0 = y * sy, fy1 = fy0 + sy;
      for (int x = 0; x < nw; x++) {
        double fx0 = x * sx, fx1 = fx0 + sx; double ta = 0, tr = 0, tg = 0, tb = 0, tw = 0;
        for (int yy = (int)fy0; yy < Math.Min(H, (int)Math.Ceiling(fy1)); yy++) {
          double wy = Math.Min(fy1, yy + 1) - Math.Max(fy0, yy); if (wy <= 0) continue;
          for (int xx = (int)fx0; xx < Math.Min(W, (int)Math.Ceiling(fx1)); xx++) {
            double wx = Math.Min(fx1, xx + 1) - Math.Max(fx0, xx); if (wx <= 0) continue;
            double w = wx * wy; int c = D[yy * W + xx]; double a = A(c) / 255.0;
            ta += a * w; tr += R(c) * a * w; tg += G(c) * a * w; tb += B(c) * a * w; tw += w;
          }
        }
        if (ta <= 0) { p.D[y * nw + x] = 0; continue; }
        int ra = (int)Math.Round(255 * ta / tw);
        p.D[y * nw + x] = (Clamp(ra) << 24) | (Clamp((int)(tr / ta)) << 16) | (Clamp((int)(tg / ta)) << 8) | Clamp((int)(tb / ta));
      }
    }
    return p;
  }
  static int Clamp(int v) { return v < 0 ? 0 : v > 255 ? 255 : v; }
  // 도트용: 알파를 0/255 로 (cut 미만은 투명)
  public void HardAlpha(int cut) { for (int i = 0; i < D.Length; i++) { int a = A(D[i]); D[i] = a < cut ? 0 : (D[i] | unchecked((int)0xFF000000)); } }
  // 대비 살짝 올리기 (축소로 흐려진 색 보정)
  public void Punch(double k) {
    for (int i = 0; i < D.Length; i++) { int c = D[i]; if (A(c) == 0) continue;
      int r = Clamp((int)((R(c) - 128) * k + 128)), g = Clamp((int)((G(c) - 128) * k + 128)), b = Clamp((int)((B(c) - 128) * k + 128));
      D[i] = (c & unchecked((int)0xFF000000)) | (r << 16) | (g << 8) | b; }
  }
  // 빈 캔버스(w×h)에 붙이기 — ax: 0 왼쪽 0.5 가운데, ay: 1 = 아래 붙임
  public Px Place(int w, int h, double ax, double ay) {
    var p = new Px(w, h); int ox = (int)Math.Round((w - W) * ax), oy = (int)Math.Round((h - H) * ay);
    for (int y = 0; y < H; y++) for (int x = 0; x < W; x++) { int tx = x + ox, ty = y + oy; if (tx >= 0 && ty >= 0 && tx < w && ty < h) p.D[ty * w + tx] = D[y * W + x]; }
    return p;
  }
  // 가로로 이어 붙이기
  public static Px HCat(List<Px> list) {
    int w = 0, h = 0; foreach (var q in list) { w += q.W; h = Math.Max(h, q.H); }
    var p = new Px(w, h); int ox = 0;
    foreach (var q in list) { for (int y = 0; y < q.H; y++) Array.Copy(q.D, y * q.W, p.D, y * w + ox, q.W); ox += q.W; }
    return p;
  }
}
