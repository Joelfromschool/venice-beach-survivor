
import { makeGrid, outline, gridToCanvas } from "./pixel.js";

const K = "#1b1424";
const SKIN = "#f4c9a0", SKIN_D = "#d29a70";

// legs + torso. o: torso, torsoD, legs, shoes, sleeve, hand, belt, arms
function body(g, o, frame) {
  const lo = frame === 1 ? 1 : 0;
  if (o.legs !== false) {
    g.rect(12, 25 - lo, 3, 4 + lo, o.legs);
    g.rect(17, 25, 3, 4, o.legs);
    g.rect(11, 28 - lo, 5, 2 + lo, o.shoes);
    g.rect(16, 28, 5, 2, o.shoes);
  }
  g.rect(10, 18, 12, 8, o.torso);
  g.rect(10, 24, 12, 2, o.torsoD);
  if (o.belt) g.rect(10, 22, 12, 1, o.belt);
  if (o.arms !== false) {
    g.rect(7, 18, 3, 6, o.sleeve || o.torso);
    g.rect(22, 18, 3, 6, o.sleeve || o.torso);
    g.rect(7, 23, 3, 2, o.hand || SKIN);
    g.rect(22, 23, 3, 2, o.hand || SKIN);
  }
}

function eye(g, x, y, iris) {
  g.rect(x, y, 2, 3, "#ffffff");
  g.rect(x + (iris === "l" ? 0 : 1), y + 1, 1, 2, K);
}

export const CAST = {};

// ---------------- PINCO: pink panther paladin ----------------
CAST.pinco = (view, frame) => {
  const g = makeGrid(32, 32);
  const pink = "#f48cc2", pinkD = "#cf5f9c", pinkL = "#fbb4d8";
  const cream = "#f8e6c8", creamD = "#dcc09a";
  const navy = "#2d4296", navyD = "#1d2c6c", gold = "#f4cc48", goldD = "#b88c20";
  // tail
  g.line(9, 24, 4, 23, pink, 2); g.line(4, 23, 2, 18, pink, 2); g.line(2, 18, 3, 14, pink, 2); g.rect(3, 13, 2, 2, pinkL);
  body(g, { torso: navy, torsoD: navyD, legs: "#34344a", shoes: "#6b4a22", sleeve: navy, hand: pink, belt: "#5a3a1a" }, frame);
  // coat gold trim
  g.rect(15, 18, 2, 6, gold);
  g.rect(10, 18, 12, 1, gold);
  g.rect(10, 23, 12, 1, goldD);
  // pauldrons
  g.rect(6, 17, 4, 3, gold); g.rect(22, 17, 4, 3, gold);
  g.rect(6, 19, 4, 1, goldD); g.rect(22, 19, 4, 1, goldD);
  // ears
  g.tri([[7, 8], [8, 1], [13, 5]], pink);
  g.tri([[19, 5], [24, 1], [25, 8]], pink);
  // head
  g.ellipse(16, 10.5, 8.5, 7.2, pink);
  g.tri([[8.6, 6.6], [9, 3], [11.8, 5.4]], pinkD);
  g.tri([[20.2, 5.4], [23, 3], [23.4, 6.6]], pinkD);
  if (view === "front") {
    // cheek shading
    g.set(9, 12, pinkL); g.set(9, 13, pinkL);
    // eyes
    g.rect(11, 8, 2, 3, "#ffffff"); g.rect(12, 9, 1, 2, K);
    g.rect(18, 8, 2, 3, "#ffffff"); g.rect(18, 9, 1, 2, K);
    // brows
    g.rect(11, 7, 2, 1, pinkD); g.rect(18, 7, 2, 1, pinkD);
    // snout big cream, jutting right
    g.ellipse(18.5, 13.2, 5.6, 3.4, cream);
    g.rect(14, 15, 8, 1, creamD);
    g.ellipse(22.6, 11.8, 1.9, 1.4, "#4a2636");
    g.set(22, 11, "#7a4a5a");
    // mouth
    g.set(18, 15, K); g.set(19, 15, K);
  } else {
    g.ellipse(16, 10.5, 7.6, 6.4, pink);
    g.rect(15, 5, 2, 9, pinkD);
  }
  outline(g, K);
  return g;
};

// ---------------- POOH: friendly bear monk, red headband, floating shoes ----------------
CAST.pooh = (view, frame) => {
  const g = makeGrid(32, 32);
  const fur = "#f2b632", furD = "#c98a1c", furL = "#f8d36a";
  const red = "#d8322c", redD = "#9c1f1c";
  const muzzle = "#f9dc8e";
  // floating shoes (gap under body)
  const lo = frame === 1 ? 1 : 0;
  g.ellipse(12.5, 28 - lo, 3.2, 1.8, red);
  g.ellipse(19.5, 28, 3.2, 1.8, red);
  g.rect(10, 28 - lo, 5, 1, redD); g.rect(17, 28, 5, 1, redD);
  // legs short
  g.rect(12, 24 - lo, 3, 3 + lo, furD); g.rect(17, 24, 3, 3, furD);
  body(g, { torso: red, torsoD: redD, legs: false, sleeve: red, hand: fur, arms: true }, frame);
  // arms are fur colored gloves? boxing gloves red
  g.ellipse(8, 23.5, 2.4, 2.2, red); g.ellipse(24, 23.5, 2.4, 2.2, red);
  g.rect(10, 18, 12, 1, "#f4c542");
  // ears
  g.ellipse(9, 4.5, 3, 3, fur); g.ellipse(23, 4.5, 3, 3, fur);
  g.ellipse(9, 4.8, 1.6, 1.6, furD); g.ellipse(23, 4.8, 1.6, 1.6, furD);
  // head
  g.ellipse(16, 10.5, 8.6, 7.4, fur);
  // headband
  g.rect(8, 6, 16, 2, red);
  if (view === "front") {
    // headband tails on left
    g.line(8, 7, 4, 9, red, 2); g.line(8, 7, 5, 5, red, 1);
    // eyes round warm
    g.rect(11, 9, 2, 3, K); g.rect(19, 9, 2, 3, K);
    g.set(11, 9, "#ffffff"); g.set(19, 9, "#ffffff");
    // muzzle
    g.ellipse(16, 14, 4.2, 2.6, muzzle);
    g.ellipse(16, 12.8, 1.6, 1.1, "#3a2418");
    // happy smile
    g.set(14, 15, K); g.set(15, 16, K); g.set(16, 16, K); g.set(17, 16, K); g.set(18, 15, K);
    g.set(10, 13, "#f08a4a"); g.set(22, 13, "#f08a4a");
  } else {
    g.rect(8, 6, 16, 2, redD);
    g.line(15, 7, 11, 11, red, 2); g.line(16, 7, 20, 10, red, 2);
  }
  outline(g, K);
  return g;
};

// ---------------- MR BEAN: pea pod archer, headband, one tooth, no arms ----------------
function beanPod(g, frame, baby) {
  const green = baby ? "#86cc46" : "#62b434", greenD = baby ? "#5a9c2a" : "#3f8a26", greenL = baby ? "#b2e676" : "#93d45a";
  const lo = frame === 1 ? 1 : 0;
  if (!baby) {
    g.rect(12, 26 - lo, 3, 3 + lo, greenD); g.rect(18, 26, 3, 3, greenD);
    g.rect(11, 28 - lo, 4, 2 + lo, "#355e1e"); g.rect(17, 28, 4, 2, "#355e1e");
  } else {
    g.rect(13, 27 - lo, 3, 2 + lo, "#355e1e"); g.rect(17, 27, 3, 2, "#355e1e");
  }
  if (!baby) {
    g.ellipse(16, 14, 7.6, 10.5, green);
    g.rect(9, 14, 15, 10, green);
    g.ellipse(16, 24, 7.4, 3.6, green);
    g.rect(11, 8, 2, 14, greenL); g.set(12, 6, greenL);
    g.rect(21, 9, 2, 15, greenD);
    g.set(16, 3, greenL);
  } else {
    g.ellipse(16, 18.5, 7.2, 8.6, green);
    g.rect(11, 13, 2, 9, greenL);
    g.rect(21, 14, 1, 9, greenD);
    g.rect(15, 8, 2, 2, greenD); g.set(14, 7, greenL); g.set(17, 7, greenL);
  }
}
CAST.bean = (view, frame) => {
  const g = makeGrid(32, 32);
  beanPod(g, frame, false);
  g.rect(9, 8, 15, 2, "#f6f3e8");
  if (view === "front") {
    g.line(9, 9, 4, 6, "#f6f3e8", 2); g.line(9, 9, 4, 12, "#dcd8c6", 2);
    g.set(11, 14, K); g.set(12, 13, K); g.set(13, 14, K);
    g.set(18, 14, K); g.set(19, 13, K); g.set(20, 14, K);
    g.rect(12, 17, 8, 1, K);
    g.rect(12, 18, 8, 3, "#6e1f2a");
    g.rect(13, 20, 6, 1, "#c4485a");
    g.rect(13, 18, 2, 2, "#ffffff");
  } else {
    g.line(23, 9, 28, 6, "#f6f3e8", 2); g.line(23, 9, 28, 12, "#dcd8c6", 2);
    g.rect(13, 15, 6, 9, "#7a4a22"); g.rect(13, 15, 6, 1, "#a06a34");
    g.line(14, 15, 13, 11, "#e8d8a8", 1); g.line(16, 15, 16, 10, "#e8d8a8", 1); g.line(18, 15, 19, 11, "#e8d8a8", 1);
    g.set(13, 10, "#e05050"); g.set(16, 9, "#e05050"); g.set(19, 10, "#e05050");
  }
  outline(g, K);
  if (view === "front") {
    g.line(26, 12, 28, 17, "#9a6230", 1); g.line(28, 17, 26, 23, "#9a6230", 1);
    g.line(26, 12, 26, 23, "#efe6c8", 1);
  }
  outline(g, K);
  return g;
};
CAST.babybean = (view, frame) => {
  const g = makeGrid(32, 32);
  beanPod(g, frame, true);
  if (view === "front") {
    g.rect(12, 16, 2, 3, K); g.set(12, 16, "#ffffff");
    g.rect(18, 16, 2, 3, K); g.set(19, 16, "#ffffff");
    g.rect(13, 21, 6, 3, "#6e1f2a");
    g.rect(14, 21, 2, 2, "#ffffff");
    g.rect(13, 23, 6, 1, "#c4485a");
    g.rect(10, 20, 2, 1, "#f29aa0"); g.rect(21, 20, 2, 1, "#f29aa0");
  } else {
    g.rect(14, 18, 4, 6, "#7a4a22");
  }
  outline(g, K);
  return g;
};

// ---------------- ASMON: dark knight ----------------
CAST.asmon = (view, frame) => {
  const g = makeGrid(32, 32);
  const hair = "#6a4226", hairD = "#452a16", hairL = "#8c5c36";
  const tee = "#f4f2ec", teeD = "#cbc7bc";
  const steel = "#8f99aa", steelD = "#596272", steelL = "#ccd3de";
  const beard = "#5a3820";
  body(g, { torso: tee, torsoD: teeD, legs: "#4a3426", shoes: "#2e2420", sleeve: SKIN, hand: SKIN, belt: "#3a2a20" }, frame);
  g.rect(6, 17, 4, 4, steelD); g.rect(22, 17, 4, 4, steelD);
  g.rect(6, 17, 4, 1, steel); g.rect(22, 17, 4, 1, steel);
  g.set(7, 18, steelL); g.set(23, 18, steelL);
  g.rect(8, 4, 16, 18, hair);
  g.rect(8, 4, 1, 18, hairD); g.rect(23, 4, 1, 18, hairD);
  g.ellipse(16, 10.5, 6.2, 6.4, SKIN);
  if (view === "front") {
    g.tri([[13.5, 18], [18.5, 18], [16, 22]], SKIN);
    g.line(13, 18, 16, 22, teeD, 1); g.line(19, 18, 16, 22, teeD, 1);
    g.rect(9, 3, 14, 4, hair);
    g.ellipse(16, 5, 7.2, 3, hair);
    g.rect(9, 5, 3, 16, hair); g.rect(20, 5, 3, 16, hair);
    g.rect(9, 5, 1, 16, hairL); g.rect(22, 6, 1, 14, hairD);
    g.line(16, 2, 16, 5, hairD, 1);
    g.set(15, 5, hairL); g.set(17, 5, hairL);
    g.rect(12, 9, 2, 2, "#ffffff"); g.set(13, 9, K); g.set(13, 10, K);
    g.rect(18, 9, 2, 2, "#ffffff"); g.set(18, 9, K); g.set(18, 10, K);
    g.rect(12, 12, 8, 1, beard);
    g.rect(11, 12, 1, 4, beard); g.rect(20, 12, 1, 4, beard);
    g.rect(12, 14, 8, 3, beard);
    g.rect(13, 17, 6, 1, beard);
    g.rect(14, 13, 4, 1, "#c98a74");
    g.rect(13, 16, 6, 1, hairD);
  } else {
    g.rect(8, 3, 16, 19, hair);
    g.rect(15, 3, 1, 18, hairD);
    g.rect(16, 3, 1, 18, hairL);
    g.rect(8, 3, 1, 19, hairD); g.rect(23, 3, 1, 19, hairD);
  }
  outline(g, K);
  if (view === "front") {
    g.rect(26, 5, 2, 17, steelL); g.rect(27, 5, 1, 17, steel);
    g.set(26, 4, steelL);
    g.rect(24, 22, 6, 1, "#3a3040"); g.rect(26, 23, 2, 3, "#2a2030");
  }
  outline(g, K);
  return g;
};

// ---------------- KAISE: white mage ----------------
CAST.kaise = (view, frame) => {
  const g = makeGrid(32, 32);
  const hair = "#221e2c", hairL = "#454056";
  const grey = "#a2a2ae", greyD = "#787884", greyL = "#c2c2cc";
  const pale = "#f3decc";
  body(g, { torso: grey, torsoD: greyD, legs: greyD, shoes: "#eceae4", sleeve: grey, hand: pale }, frame);
  g.rect(9, 21, 14, 5, grey); g.rect(9, 25, 14, 1, greyD);
  g.rect(12, 18, 8, 1, greyL);
  g.rect(8, 3, 16, 21, hair);
  g.rect(8, 3, 1, 21, hairL);
  g.ellipse(16, 10.5, 6.2, 6.4, pale);
  if (view === "front") {
    g.rect(9, 4, 14, 3, hair);
    g.ellipse(16, 5, 7, 3, hair);
    g.rect(9, 5, 2, 18, hair); g.rect(21, 5, 2, 18, hair);
    g.tri([[11, 5], [15, 5], [12, 9]], hair);
    g.tri([[21, 5], [17, 5], [20, 9]], hair);
    g.line(16, 4, 15, 8, hair, 1);
    g.set(14, 6, hairL);
    g.rect(12, 10, 2, 2, K); g.set(12, 10, "#ffffff");
    g.rect(18, 10, 2, 2, K); g.set(19, 10, "#ffffff");
    g.rect(15, 14, 2, 1, "#c98a80");
    g.set(11, 13, "#f2b8b0"); g.set(20, 13, "#f2b8b0");
  } else {
    g.rect(8, 3, 16, 21, hair);
    g.rect(15, 3, 1, 20, hairL);
    g.rect(23, 4, 1, 19, hairL);
  }
  outline(g, K);
  if (view === "front") {
    g.rect(26, 8, 1, 20, "#8a6a3a"); g.ellipse(26.5, 6.5, 2.2, 2.4, "#f6f2ff"); g.set(26, 5, "#ffffff");
  }
  outline(g, K);
  return g;
};

// ---------------- MOGU MOGU: always inside dirt mound ----------------
CAST.mogu = (view, frame) => {
  const g = makeGrid(32, 32);
  const dirt = "#7a5230", dirtD = "#553620", dirtL = "#9a6c42";
  const fur = "#8a6238", furD = "#5e4024";
  // mound
  g.ellipse(16, 24, 13, 7, dirt);
  g.tri([[3, 25], [16, 12], [29, 25]], dirt);
  g.ellipse(16, 24, 13, 7, dirt);
  // clumps
  for (const [x, y] of [[6, 24], [9, 27], [22, 26], [25, 23], [12, 28], [19, 22], [7, 20], [24, 19]]) { g.rect(x, y, 2, 1, dirtD); g.set(x, y - 1, dirtL); }
  // head poking out
  const bob = frame === 1 ? -1 : 0;
  g.ellipse(16, 13 + bob, 6.5, 6, fur);
  g.ellipse(10.5, 9 + bob, 2.2, 2.2, fur); g.ellipse(21.5, 9 + bob, 2.2, 2.2, fur);
  if (view === "front") {
    g.ellipse(16, 15 + bob, 3.6, 2.4, "#c9a070");
    g.rect(12, 11 + bob, 2, 2, K); g.rect(18, 11 + bob, 2, 2, K);
    g.set(12, 11 + bob, "#ffffff"); g.set(18, 11 + bob, "#ffffff");
    g.ellipse(16, 14 + bob, 1.4, 1, "#2a1a12");
    g.set(14, 16 + bob, K); g.set(17, 16 + bob, K);
  } else {
    g.ellipse(16, 13 + bob, 6, 5.5, furD);
  }
  // mound front lip covering lower body always
  g.ellipse(16, 22, 11, 4.5, dirt);
  g.rect(5, 22, 22, 4, dirt);
  for (const [x, y] of [[8, 23], [14, 24], [21, 23], [18, 21]]) g.rect(x, y, 2, 1, dirtD);
  outline(g, K);
  return g;
};

// ---------------- KERMIT: blue mage frog ----------------
function frog(g, view, frame, dark) {
  const gr = dark ? "#3f7a3a" : "#5cb84a", grD = dark ? "#2a5528" : "#3c8a32", grL = dark ? "#5a9a50" : "#8ad874";
  const lo = frame === 1 ? 1 : 0;
  g.rect(11, 27 - lo, 4, 2 + lo, grD); g.rect(18, 27, 4, 2, grD);
  const robe = dark ? "#2a2238" : "#3b6fb5", robeD = dark ? "#1a1426" : "#284c82";
  g.rect(10, 19, 12, 8, robe); g.rect(10, 25, 12, 2, robeD);
  g.rect(7, 19, 3, 5, robe); g.rect(22, 19, 3, 5, robe);
  g.rect(7, 23, 3, 2, gr); g.rect(22, 23, 3, 2, gr);
  // eyes bulging
  g.ellipse(11.5, 7, 3.6, 3.4, gr); g.ellipse(20.5, 7, 3.6, 3.4, gr);
  g.ellipse(16, 12, 8.5, 6, gr);
  if (view === "front") {
    g.ellipse(11.5, 7, 2.2, 2.2, "#ffffff"); g.ellipse(20.5, 7, 2.2, 2.2, "#ffffff");
    g.rect(11, 6, 1, 2, K); g.rect(20, 6, 1, 2, K);
    // wide mouth
    g.line(9, 14, 23, 14, grD, 1);
    g.set(10, 15, grD); g.set(22, 15, grD);
    g.rect(11, 15, 10, 1, dark ? "#6a3a3a" : "#d86a6a");
  } else {
    g.ellipse(11.5, 7, 2.4, 2.2, grD); g.ellipse(20.5, 7, 2.4, 2.2, grD);
  }
  if (dark) { // hood
    g.tri([[6, 12], [16, 0], [26, 12]], "#241c33");
    g.ellipse(16, 12.5, 7, 5.5, gr);
    if (view === "front") {
      g.ellipse(12, 9, 2, 2.2, "#ffd23a"); g.ellipse(20, 9, 2, 2.2, "#ffd23a");
      g.rect(12, 8, 1, 2, K); g.rect(20, 8, 1, 2, K);
      g.line(10, 14, 22, 14, grD, 1);
    }
  }
}
CAST.kermit = (view, frame) => { const g = makeGrid(32, 32); frog(g, view, frame, false); outline(g, K); return g; };
CAST.darkkermit = (view, frame) => { const g = makeGrid(32, 32); frog(g, view, frame, true); outline(g, K); return g; };

// ---------------- MR POOPING: alchemist sage, older man, white hair, lab coat ----------------
CAST.pooping = (view, frame) => {
  const g = makeGrid(32, 32);
  const coat = "#f1f1ec", coatD = "#c8c8c0", vest = "#5a5550";
  const wh = "#e6e2da", whD = "#bdb8ae";
  const sk = "#e8c4a4";
  body(g, { torso: coat, torsoD: coatD, legs: "#3a3632", shoes: "#1f1c1a", sleeve: coat, hand: sk }, frame);
  g.rect(14, 18, 4, 7, vest); g.rect(15, 18, 2, 2, "#ffffff");
  g.set(15, 21, "#d8b040");
  // head
  g.ellipse(16, 10.5, 6.6, 6.6, sk);
  // white hair sides
  g.rect(9, 6, 2, 8, wh); g.rect(21, 6, 2, 8, wh);
  g.ellipse(16, 5.5, 6.8, 2.8, wh);
  if (view === "front") {
    g.rect(12, 9, 2, 2, K); g.rect(18, 9, 2, 2, K);
    // glasses
    g.rect(11, 8, 4, 1, "#8a8a90"); g.rect(17, 8, 4, 1, "#8a8a90");
    // mustache
    g.rect(13, 13, 6, 1, whD);
    g.rect(14, 14, 4, 1, "#b07060");
    // wrinkles
    g.set(10, 11, SKIN_D);
  } else {
    g.ellipse(16, 8, 7, 5, wh);
    g.rect(9, 8, 14, 5, wh);
  }
  outline(g, K);
  if (view === "front") { // flask
    g.rect(25, 20, 3, 4, "#7ad0e8"); g.rect(26, 18, 1, 2, "#cfeef8");
    g.set(26, 22, "#bff0ff");
  }
  outline(g, K);
  return g;
};

// ---------------- BRONNY: dragoon, basketball jersey look + armor, lance ----------------
CAST.bronny = (view, frame) => {
  const g = makeGrid(32, 32);
  const pur = "#5b2a86", purD = "#3e1a60", gold = "#f2c230";
  const sk = "#8a5532", skD = "#6a3e22";
  const steel = "#aab2c0", steelD = "#6e7686";
  body(g, { torso: pur, torsoD: purD, legs: purD, shoes: "#f0f0f0", sleeve: sk, hand: sk, belt: gold }, frame);
  g.rect(10, 18, 12, 1, gold);
  g.rect(6, 17, 4, 3, steel); g.rect(22, 17, 4, 3, steel);
  if (view === "front") { g.rect(15, 20, 2, 3, gold); g.set(14, 20, gold); g.set(17, 20, gold); }
  // head
  g.ellipse(16, 11, 6.4, 6.4, sk);
  // short dark hair
  g.ellipse(16, 6.5, 6.8, 3.2, "#1c1614");
  g.rect(9, 6, 2, 5, "#1c1614"); g.rect(21, 6, 2, 5, "#1c1614");
  if (view === "front") {
    g.rect(12, 10, 2, 2, K); g.rect(18, 10, 2, 2, K);
    g.set(12, 10, "#ffffff");
    g.rect(14, 14, 4, 1, "#e8d8c8");
    // short beard
    g.rect(13, 15, 6, 1, "#2a201c");
  } else {
    g.ellipse(16, 8, 6.8, 4.5, "#1c1614");
  }
  // dragoon helm crest? keep hair visible. small winged helm band
  outline(g, K);
  if (view === "front") {
    g.line(27, 28, 27, 3, "#b8b8c0", 1);
    g.tri([[26, 4], [28, 4], [27, 0]], steel);
    g.rect(26, 5, 3, 1, gold);
  }
  outline(g, K);
  return g;
};

// ---------------- enemies ----------------
CAST.bandit = (view, frame) => {
  const g = makeGrid(32, 32);
  body(g, { torso: "#6b4a2e", torsoD: "#4a301c", legs: "#3a2a20", shoes: "#221a14", sleeve: "#6b4a2e", hand: SKIN, belt: "#2a1a10" }, frame);
  g.ellipse(16, 10.5, 6.8, 6.6, SKIN);
  g.ellipse(16, 6, 7, 3, "#8a2a2a"); // red bandana
  g.rect(9, 6, 14, 2, "#8a2a2a");
  if (view === "front") {
    g.rect(9, 9, 14, 3, "#2a2430"); // mask
    g.rect(12, 10, 2, 1, "#ffffff"); g.rect(18, 10, 2, 1, "#ffffff");
    g.line(23, 7, 26, 4, "#8a2a2a", 2);
  }
  outline(g, K);
  if (view === "front") { g.line(26, 24, 26, 12, "#c8ccd4", 1); g.rect(25, 22, 3, 1, "#8a6a2a"); }
  outline(g, K);
  return g;
};
CAST.goblin = (view, frame) => {
  const g = makeGrid(32, 32);
  const gr = "#7aa83a", grD = "#557a24";
  body(g, { torso: "#8a5a2a", torsoD: "#5e3c1a", legs: grD, shoes: "#3a2a1a", sleeve: gr, hand: gr }, frame);
  g.tri([[9, 10], [2, 6], [9, 6]], gr); g.tri([[23, 10], [30, 6], [23, 6]], gr);
  g.ellipse(16, 10.5, 7, 6.4, gr);
  if (view === "front") {
    g.rect(11, 9, 3, 2, "#f2d23a"); g.rect(18, 9, 3, 2, "#f2d23a");
    g.set(12, 9, K); g.set(19, 9, K);
    g.tri([[15, 11], [17, 11], [16, 14]], grD);
    g.rect(12, 15, 8, 1, K); g.set(13, 15, "#ffffff");
  }
  outline(g, K);
  return g;
};
CAST.imp = (view, frame) => {
  const g = makeGrid(32, 32);
  const p = "#8a4ab8", pD = "#5e2e86";
  // wings
  g.tri([[8, 18], [1, 12], [3, 22]], pD); g.tri([[24, 18], [31, 12], [29, 22]], pD);
  body(g, { torso: p, torsoD: pD, legs: pD, shoes: "#2a1a30", sleeve: p, hand: p }, frame);
  g.tri([[10, 6], [9, 1], [13, 4]], "#e8d8a0"); g.tri([[22, 6], [23, 1], [19, 4]], "#e8d8a0");
  g.ellipse(16, 10.5, 7, 6.4, p);
  if (view === "front") {
    g.rect(11, 9, 3, 2, "#ffe060"); g.rect(18, 9, 3, 2, "#ffe060");
    g.set(12, 9, K); g.set(19, 9, K);
    g.rect(12, 14, 8, 1, K);
  }
  outline(g, K);
  return g;
};
CAST.knight = (view, frame) => {
  const g = makeGrid(32, 32);
  const s = "#9aa3b2", sD = "#626a7a", sL = "#d0d6e0";
  body(g, { torso: s, torsoD: sD, legs: sD, shoes: "#3a3e48", sleeve: s, hand: sD, belt: "#7a2a2a" }, frame);
  g.rect(6, 17, 4, 3, sL); g.rect(22, 17, 4, 3, sL);
  g.ellipse(16, 10.5, 7, 6.8, s);
  g.rect(9, 9, 14, 3, "#1c1a22");
  if (view === "front") { g.rect(12, 10, 2, 1, "#ff5a4a"); g.rect(18, 10, 2, 1, "#ff5a4a"); g.rect(15, 3, 2, 3, "#c8322c"); }
  else g.rect(15, 3, 2, 3, "#c8322c");
  outline(g, K);
  if (view === "front") { g.rect(26, 8, 2, 14, sL); g.rect(24, 22, 6, 1, "#c8a040"); }
  outline(g, K);
  return g;
};
CAST.mage = (view, frame) => {
  const g = makeGrid(32, 32);
  const r = "#b8323a", rD = "#7e1e26";
  g.rect(9, 18, 14, 10, r); g.rect(9, 26, 14, 2, rD);
  g.rect(7, 18, 3, 6, r); g.rect(22, 18, 3, 6, r);
  g.ellipse(16, 11, 6.4, 6.2, SKIN);
  g.tri([[7, 9], [16, 0], [25, 9]], "#3a2a6a");
  g.rect(6, 8, 20, 2, "#3a2a6a");
  if (view === "front") { g.rect(12, 10, 2, 2, K); g.rect(18, 10, 2, 2, K); g.rect(14, 14, 4, 1, SKIN_D); }
  outline(g, K);
  if (view === "front") { g.rect(26, 10, 1, 18, "#6a4a2a"); g.ellipse(26.5, 9, 2, 2, "#ff7a3a"); }
  outline(g, K);
  return g;
};
CAST.boss = (view, frame) => {
  const g = makeGrid(32, 32);
  const s = "#3a3448", sD = "#221e2e", gold = "#d8a830";
  body(g, { torso: s, torsoD: sD, legs: sD, shoes: "#14121a", sleeve: s, hand: sD, belt: gold }, frame);
  g.rect(5, 16, 5, 4, gold); g.rect(22, 16, 5, 4, gold);
  g.ellipse(16, 10.5, 7.4, 7, s);
  g.rect(9, 9, 14, 3, "#0e0c14");
  if (view === "front") { g.rect(12, 10, 2, 1, "#ff3a3a"); g.rect(18, 10, 2, 1, "#ff3a3a"); }
  // crown horns
  g.tri([[9, 5], [8, 0], [12, 4]], gold); g.tri([[23, 5], [24, 0], [20, 4]], gold);
  g.rect(11, 4, 10, 2, gold);
  outline(g, K);
  if (view === "front") { g.rect(27, 4, 2, 20, "#c8ccd8"); g.rect(25, 23, 6, 1, gold); }
  outline(g, K);
  return g;
};

export function renderSheet(list) {
  const S = 4, cell = 32 * S;
  const c = document.createElement("canvas");
  c.width = cell * list.length; c.height = cell * 2;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#6aa84f"; ctx.fillRect(0, 0, c.width, c.height);
  list.forEach((id, i) => {
    for (let v = 0; v < 2; v++) {
      const g = CAST[id](v ? "back" : "front", 0);
      ctx.drawImage(gridToCanvas(g, S), i * cell, v * cell);
    }
  });
  return c;
}
