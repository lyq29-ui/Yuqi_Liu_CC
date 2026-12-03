let particleCount = 220000;

function setup() {
  createCanvas(600, 800);
  pixelDensity(1);
  background(12, 25, 65);

  for (let i = 0; i < particleCount; i++) {

    let x = random(width);
    let y = random(height);

    // 让色块产生不规则的弯曲
    let offset = noise(x * 0.004, y * 0.006);
    offset = map(offset, 0, 1, -150, 150);

    // 生成纵向拉伸的色块
    let n = noise((x + offset) * 0.012, y * 0.003);

    // 控制粒子的颜色
    let r;
    let g;
    let b;

    if (n < 0.4) {

      // 深蓝色区域
      r = 20;
      g = 40;
      b = 100;

    } else if (n < 0.5) {

      // 蓝色过渡区域
      r = 35;
      g = 75;
      b = 150;

    } else if (n < 0.6) {

      // 浅蓝色区域
      r = 65;
      g = 125;
      b = 195;

    } else {

      // 明亮区域
      r = 110;
      g = 175;
      b = 225;
    }

    // 在色块交界处形成亮色边缘
    if (n > 0.49 && n < 0.515) {
      r = 150;
      g = 210;
      b = 245;
    }

    // 增加颗粒之间的颜色差异
    let detail = random(-20, 20);

    stroke(r + detail, g + detail, b + detail, 200);

    strokeWeight(random(0.5, 1.5));

    // 控制不同区域的粒子密度
    let chance = map(n, 0, 1, 0.3, 1);

    if (random(1) < chance) {
      point(x, y);
    }
  }

  noLoop();
}