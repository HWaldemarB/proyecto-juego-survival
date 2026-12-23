/**
 * Capas pixel art del personaje: un cuerpo base común y cuatro capas de apariencia.
 * Las coordenadas están en una grilla de 32×32; el renderer del juego escala y cachea
 * el resultado. Norte se refleja para conservar la mano del arma, y oeste refleja este.
 */
export const CHARACTER_LAYER_VARIANTS = Object.freeze(['mage', 'druid', 'archer', 'tank']);
const VARIANT_SET = new Set(CHARACTER_LAYER_VARIANTS);
const DIRECTION_SET = new Set(['N', 'S', 'E', 'W']);

function characterLayerBox(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

function drawFrontLeg(c, x, offset) {
  characterLayerBox(c, x, 22, 3, 5 + offset, '#49453f');
  characterLayerBox(c, x, 22, 1, 4 + offset, '#5f5a51');
  characterLayerBox(c, x, 26 + offset, 3, 4, '#292724');
  characterLayerBox(c, x, 26 + offset, 3, 1, '#574d42');
  characterLayerBox(c, x, 28 + offset, 2, 1, '#3d3832');
}

function drawBase(c, dir, stride = 0) {
  if (dir === 'S') {
    // Piernas y botas: una avanza mientras la otra queda atrás.
    drawFrontLeg(c, 12, stride);
    drawFrontLeg(c, 17, -stride);

    // Torso, hombros y brazos.
    characterLayerBox(c, 11, 14, 10, 8, '#676d67');
    characterLayerBox(c, 13, 15, 4, 5, '#838980');
    characterLayerBox(c, 11, 19, 2, 3, '#4b534f');
    characterLayerBox(c, 11, 21, 10, 1, '#4b534f');
    characterLayerBox(c, 10, 14, 2, 2, '#7d837a');
    characterLayerBox(c, 20, 14, 2, 2, '#7d837a');
    characterLayerBox(c, 8, 15, 3, 6, '#676d67');
    characterLayerBox(c, 21, 15, 3, 6, '#676d67');
    characterLayerBox(c, 8, 15, 1, 4, '#7e847b');
    characterLayerBox(c, 21, 15, 1, 4, '#7e847b');
    characterLayerBox(c, 8, 21, 3, 2, '#d0a880');
    characterLayerBox(c, 21, 21, 3, 2, '#d0a880');
    characterLayerBox(c, 8, 22, 3, 1, '#ad8765');
    characterLayerBox(c, 21, 22, 3, 1, '#ad8765');

    // Cinturón y hebilla de cobre.
    characterLayerBox(c, 11, 20, 10, 2, '#6b4b36');
    characterLayerBox(c, 15, 20, 2, 2, '#c28a54');
    characterLayerBox(c, 15, 20, 1, 1, '#e2b476');

    // Cuello, cabeza, pelo y rostro.
    characterLayerBox(c, 14, 12, 2, 2, '#b78c67');
    characterLayerBox(c, 11, 9, 1, 2, '#c59d77');
    characterLayerBox(c, 20, 9, 1, 2, '#c59d77');
    characterLayerBox(c, 12, 6, 6, 6, '#d8b28a');
    characterLayerBox(c, 13, 7, 3, 2, '#edcba2');
    characterLayerBox(c, 12, 11, 6, 1, '#b88e69');
    characterLayerBox(c, 11, 5, 8, 2, '#3b322c');
    characterLayerBox(c, 11, 7, 1, 3, '#3b322c');
    characterLayerBox(c, 20, 7, 1, 3, '#3b322c');
    characterLayerBox(c, 13, 5, 3, 1, '#574a3f');
    characterLayerBox(c, 13, 9, 1, 1, '#182026');
    characterLayerBox(c, 16, 9, 1, 1, '#182026');
    characterLayerBox(c, 15, 10, 1, 1, '#c19a74');
  } else if (dir === 'N') {
    drawFrontLeg(c, 12, stride);
    drawFrontLeg(c, 17, -stride);

    characterLayerBox(c, 11, 14, 10, 8, '#676d67');
    characterLayerBox(c, 14, 15, 4, 4, '#777d75');
    characterLayerBox(c, 11, 19, 2, 3, '#4b534f');
    characterLayerBox(c, 19, 19, 2, 3, '#4b534f');
    characterLayerBox(c, 10, 14, 2, 2, '#7d837a');
    characterLayerBox(c, 20, 14, 2, 2, '#7d837a');
    characterLayerBox(c, 8, 15, 3, 6, '#676d67');
    characterLayerBox(c, 21, 15, 3, 6, '#676d67');
    characterLayerBox(c, 8, 15, 1, 4, '#7e847b');
    characterLayerBox(c, 21, 15, 1, 4, '#7e847b');
    characterLayerBox(c, 8, 21, 3, 2, '#d0a880');
    characterLayerBox(c, 21, 21, 3, 2, '#d0a880');
    characterLayerBox(c, 8, 22, 3, 1, '#ad8765');
    characterLayerBox(c, 21, 22, 3, 1, '#ad8765');

    characterLayerBox(c, 11, 20, 10, 2, '#6b4b36');
    characterLayerBox(c, 15, 20, 2, 2, '#c28a54');
    characterLayerBox(c, 11, 21, 10, 1, '#543a2a');

    characterLayerBox(c, 14, 12, 2, 1, '#b78c67');
    characterLayerBox(c, 11, 9, 1, 2, '#c59d77');
    characterLayerBox(c, 20, 9, 1, 2, '#c59d77');
    characterLayerBox(c, 12, 5, 6, 7, '#3b322c');
    characterLayerBox(c, 13, 6, 3, 2, '#574a3f');
    characterLayerBox(c, 14, 8, 2, 3, '#4b3f35');
    characterLayerBox(c, 12, 11, 6, 1, '#2b2420');
  } else {
    // Perfil mirando al este. Oeste se obtiene reflejando esta vista.
    const backX = -stride;
    const frontX = stride;
    characterLayerBox(c, 12 + backX, 26, 3, 4, '#292724');
    characterLayerBox(c, 12 + backX, 26, 3, 1, '#574d42');
    characterLayerBox(c, 17 + frontX, 26, 3, 4, '#292724');
    characterLayerBox(c, 17 + frontX, 26, 3, 1, '#574d42');
    characterLayerBox(c, 20 + frontX, 28, 1, 2, '#3d3832');
    characterLayerBox(c, 13 + backX, 22, 3, 5, '#49453f');
    characterLayerBox(c, 17 + frontX, 22, 3, 5, '#49453f');
    characterLayerBox(c, 17 + frontX, 22, 1, 4, '#5f5a51');

    characterLayerBox(c, 13, 14, 6, 7, '#676d67');
    characterLayerBox(c, 16, 15, 2, 5, '#838980');
    characterLayerBox(c, 13, 19, 2, 3, '#4b534f');
    characterLayerBox(c, 14, 14, 4, 2, '#7d837a');
    characterLayerBox(c, 15, 15, 3, 6, '#676d67');
    characterLayerBox(c, 17, 15, 1, 4, '#7e847b');
    characterLayerBox(c, 15, 21, 3, 2, '#d0a880');
    characterLayerBox(c, 15, 22, 3, 1, '#ad8765');

    characterLayerBox(c, 13, 20, 6, 2, '#6b4b36');
    characterLayerBox(c, 17, 20, 1, 2, '#c28a54');

    characterLayerBox(c, 15, 12, 2, 2, '#b78c67');
    characterLayerBox(c, 13, 6, 6, 6, '#d8b28a');
    characterLayerBox(c, 19, 9, 1, 2, '#d8b28a');
    characterLayerBox(c, 15, 7, 3, 2, '#edcba2');
    characterLayerBox(c, 14, 11, 5, 1, '#b88e69');
    characterLayerBox(c, 12, 5, 6, 2, '#3b322c');
    characterLayerBox(c, 12, 7, 2, 4, '#3b322c');
    characterLayerBox(c, 13, 5, 3, 1, '#574a3f');
    characterLayerBox(c, 17, 9, 1, 1, '#182026');
  }
}

function drawMageLayer(c, dir, stride = 0) {
  const robeDark = '#1c254a';
  const robe = '#2a3766';
  const robeLight = '#3c4e8b';
  const copper = '#b27a4a';
  if (dir === 'S') {
    characterLayerBox(c, 10, 19, 12, 8, robeDark);
    characterLayerBox(c, 13, 19, 4, 8, robe);
    characterLayerBox(c, 10, 23, 2, 4, '#141c3a');
    characterLayerBox(c, 20, 23, 2, 4, '#141c3a');
    characterLayerBox(c, 10, 26, 12, 1, copper);
    characterLayerBox(c, 14, 26, 4, 1, '#d39a61');
    characterLayerBox(c, 11, 13, 10, 7, robe);
    characterLayerBox(c, 13, 14, 4, 5, robeLight);
    characterLayerBox(c, 11, 17, 2, 3, robeDark);
    characterLayerBox(c, 15, 14, 2, 2, '#c28a54');
    characterLayerBox(c, 15, 14, 1, 1, '#f0c281');
    characterLayerBox(c, 8, 14, 3, 7, robe);
    characterLayerBox(c, 21, 14, 3, 7, robe);
    characterLayerBox(c, 8, 14, 1, 4, robeLight);
    characterLayerBox(c, 8, 20, 3, 1, copper);
    characterLayerBox(c, 21, 20, 3, 1, copper);
    characterLayerBox(c, 11, 3, 10, 3, robeDark);
    characterLayerBox(c, 14, 2, 4, 1, robe);
    characterLayerBox(c, 15, 1, 2, 1, robeDark);
    characterLayerBox(c, 12, 4, 7, 1, robeLight);
    characterLayerBox(c, 10, 6, 2, 6, robeDark);
    characterLayerBox(c, 20, 6, 2, 6, robeDark);
    characterLayerBox(c, 12, 5, 7, 1, '#151c3b');
    c.save();
    c.translate(0, -stride);
    characterLayerBox(c, 24, 6, 2, 23, '#6b4b33');
    characterLayerBox(c, 24, 6, 1, 22, '#90643f');
    characterLayerBox(c, 23, 3, 4, 4, '#2e7780');
    characterLayerBox(c, 24, 2, 2, 5, '#68d8d3');
    characterLayerBox(c, 24, 4, 1, 2, '#c7f6ed');
    characterLayerBox(c, 23, 5, 1, 1, '#3e9ba3');
    c.restore();
  } else if (dir === 'N') {
    characterLayerBox(c, 10, 19, 12, 8, robeDark);
    characterLayerBox(c, 15, 19, 2, 7, robe);
    characterLayerBox(c, 10, 23, 2, 4, '#141c3a');
    characterLayerBox(c, 20, 23, 2, 4, '#141c3a');
    characterLayerBox(c, 10, 26, 12, 1, copper);
    characterLayerBox(c, 11, 13, 10, 7, robe);
    characterLayerBox(c, 13, 14, 4, 5, robeLight);
    characterLayerBox(c, 15, 14, 1, 5, robeLight);
    characterLayerBox(c, 8, 14, 3, 7, robe);
    characterLayerBox(c, 21, 14, 3, 7, robe);
    characterLayerBox(c, 8, 14, 1, 4, robeLight);
    characterLayerBox(c, 8, 20, 3, 1, copper);
    characterLayerBox(c, 21, 20, 3, 1, copper);
    characterLayerBox(c, 10, 4, 11, 8, robeDark);
    characterLayerBox(c, 13, 4, 4, 6, robe);
    characterLayerBox(c, 15, 3, 1, 7, robeLight);
    characterLayerBox(c, 14, 2, 4, 1, robeDark);
    characterLayerBox(c, 12, 11, 7, 1, '#141c3a');
    characterLayerBox(c, 14, 12, 2, 1, copper);
    c.save();
    c.translate(0, -stride);
    characterLayerBox(c, 24, 6, 2, 23, '#6b4b33');
    characterLayerBox(c, 24, 6, 1, 22, '#90643f');
    characterLayerBox(c, 23, 3, 4, 4, '#2e7780');
    characterLayerBox(c, 24, 2, 2, 5, '#68d8d3');
    characterLayerBox(c, 24, 4, 1, 2, '#c7f6ed');
    characterLayerBox(c, 23, 5, 1, 1, '#3e9ba3');
    c.restore();
  } else {
    characterLayerBox(c, 12, 19, 7, 8, robeDark);
    characterLayerBox(c, 16, 19, 2, 8, robe);
    characterLayerBox(c, 12, 23, 1, 4, '#141c3a');
    characterLayerBox(c, 12, 26, 7, 1, copper);
    characterLayerBox(c, 13, 13, 6, 7, robe);
    characterLayerBox(c, 16, 14, 2, 5, robeLight);
    characterLayerBox(c, 13, 18, 1, 2, robeDark);
    characterLayerBox(c, 14, 14, 3, 7, robe);
    characterLayerBox(c, 16, 14, 1, 4, robeLight);
    characterLayerBox(c, 14, 20, 3, 1, copper);
    characterLayerBox(c, 10, 4, 7, 8, robeDark);
    characterLayerBox(c, 11, 3, 7, 2, robe);
    characterLayerBox(c, 9, 3, 3, 2, robeDark);
    characterLayerBox(c, 11, 4, 5, 1, robeLight);
    characterLayerBox(c, 10, 7, 2, 5, '#141c3a');
    characterLayerBox(c, 13, 6, 1, 6, robe);
    characterLayerBox(c, 12, 11, 2, 1, robeDark);
    c.save();
    c.translate(0, -stride);
    characterLayerBox(c, 24, 6, 2, 23, '#6b4b33');
    characterLayerBox(c, 24, 6, 1, 22, '#90643f');
    characterLayerBox(c, 23, 3, 4, 4, '#2e7780');
    characterLayerBox(c, 24, 2, 2, 5, '#68d8d3');
    characterLayerBox(c, 24, 4, 1, 2, '#c7f6ed');
    characterLayerBox(c, 23, 5, 1, 1, '#3e9ba3');
    c.restore();
  }
}

function drawDruidLayer(c, dir, stride = 0) {
  const mossDark = '#354f32';
  const moss = '#5d7d48';
  const mossLight = '#88a45f';
  const leaf = '#b7d77d';
  const leather = '#9a744c';
  if (dir === 'S') {
    characterLayerBox(c, 9, 13, 14, 6, mossDark);
    characterLayerBox(c, 11, 13, 10, 1, moss);
    characterLayerBox(c, 13, 14, 4, 3, moss);
    characterLayerBox(c, 9, 17, 2, 2, '#263b27');
    characterLayerBox(c, 21, 17, 2, 2, '#263b27');
    characterLayerBox(c, 15, 15, 2, 3, leaf);
    characterLayerBox(c, 14, 16, 1, 1, mossLight);
    characterLayerBox(c, 9, 18, 3, 9, mossDark);
    characterLayerBox(c, 20, 18, 3, 9, mossDark);
    characterLayerBox(c, 9, 18, 1, 6, moss);
    characterLayerBox(c, 22, 18, 1, 6, moss);
    characterLayerBox(c, 9, 26, 2, 1, '#263b27');
    characterLayerBox(c, 21, 26, 2, 1, '#263b27');
    characterLayerBox(c, 12, 19, 8, 7, '#3f5c36');
    characterLayerBox(c, 14, 19, 4, 7, '#6b4d32');
    characterLayerBox(c, 12, 26, 8, 1, leather);
    characterLayerBox(c, 17, 20, 3, 3, leather);
    characterLayerBox(c, 18, 19, 2, 2, leaf);
    characterLayerBox(c, 15, 20, 2, 2, '#c28a54');
    characterLayerBox(c, 15, 20, 1, 1, '#efc080');
    characterLayerBox(c, 8, 14, 3, 6, moss);
    characterLayerBox(c, 21, 14, 3, 6, moss);
    characterLayerBox(c, 8, 14, 1, 3, mossLight);
    characterLayerBox(c, 8, 20, 3, 1, leather);
    characterLayerBox(c, 21, 20, 3, 1, leather);
    characterLayerBox(c, 10, 4, 11, 3, mossDark);
    characterLayerBox(c, 10, 7, 2, 5, mossDark);
    characterLayerBox(c, 20, 7, 2, 5, moss);
    characterLayerBox(c, 12, 6, 6, 1, leather);
    characterLayerBox(c, 11, 2, 3, 2, moss);
    characterLayerBox(c, 13, 1, 3, 2, mossLight);
    characterLayerBox(c, 16, 1, 3, 2, leaf);
    characterLayerBox(c, 19, 2, 2, 2, moss);
    characterLayerBox(c, 17, 1, 1, 1, '#dcebb1');
    c.save();
    c.translate(0, -stride);
    characterLayerBox(c, 24, 7, 2, 22, '#705136');
    characterLayerBox(c, 24, 7, 1, 21, '#96704a');
    characterLayerBox(c, 22, 3, 4, 3, moss);
    characterLayerBox(c, 23, 2, 2, 2, mossLight);
    characterLayerBox(c, 21, 4, 2, 2, leaf);
    characterLayerBox(c, 26, 4, 2, 2, moss);
    characterLayerBox(c, 24, 4, 1, 2, '#dcebb1');
    c.restore();
  } else if (dir === 'N') {
    characterLayerBox(c, 9, 13, 14, 12, mossDark);
    characterLayerBox(c, 11, 14, 10, 4, moss);
    characterLayerBox(c, 13, 15, 4, 2, mossLight);
    characterLayerBox(c, 15, 18, 1, 6, mossLight);
    characterLayerBox(c, 9, 22, 2, 3, '#263b27');
    characterLayerBox(c, 21, 22, 2, 3, '#263b27');
    characterLayerBox(c, 9, 26, 14, 1, '#263b27');
    characterLayerBox(c, 8, 14, 3, 6, moss);
    characterLayerBox(c, 21, 14, 3, 6, moss);
    characterLayerBox(c, 8, 20, 3, 1, leather);
    characterLayerBox(c, 21, 20, 3, 1, leather);
    characterLayerBox(c, 10, 3, 11, 10, mossDark);
    characterLayerBox(c, 13, 4, 4, 6, moss);
    characterLayerBox(c, 12, 12, 7, 1, '#263b27');
    characterLayerBox(c, 11, 2, 3, 2, moss);
    characterLayerBox(c, 13, 1, 3, 2, mossLight);
    characterLayerBox(c, 16, 1, 3, 2, leaf);
    characterLayerBox(c, 19, 2, 2, 2, moss);
    characterLayerBox(c, 17, 1, 1, 1, '#dcebb1');
    c.save();
    c.translate(0, -stride);
    characterLayerBox(c, 24, 7, 2, 22, '#705136');
    characterLayerBox(c, 24, 7, 1, 21, '#96704a');
    characterLayerBox(c, 22, 3, 4, 3, moss);
    characterLayerBox(c, 23, 2, 2, 2, mossLight);
    characterLayerBox(c, 21, 4, 2, 2, leaf);
    characterLayerBox(c, 26, 4, 2, 2, moss);
    characterLayerBox(c, 24, 4, 1, 2, '#dcebb1');
    c.restore();
  } else {
    characterLayerBox(c, 11, 13, 8, 12, mossDark);
    characterLayerBox(c, 16, 14, 3, 9, moss);
    characterLayerBox(c, 16, 14, 2, 2, mossLight);
    characterLayerBox(c, 11, 26, 8, 1, '#263b27');
    characterLayerBox(c, 14, 14, 3, 6, moss);
    characterLayerBox(c, 14, 20, 3, 1, leather);
    characterLayerBox(c, 10, 4, 7, 7, mossDark);
    characterLayerBox(c, 11, 3, 7, 2, moss);
    characterLayerBox(c, 10, 7, 2, 4, '#263b27');
    characterLayerBox(c, 13, 6, 6, 1, leather);
    characterLayerBox(c, 11, 2, 3, 2, mossLight);
    characterLayerBox(c, 14, 1, 3, 2, leaf);
    characterLayerBox(c, 17, 2, 2, 2, moss);
    c.save();
    c.translate(0, -stride);
    characterLayerBox(c, 24, 7, 2, 22, '#705136');
    characterLayerBox(c, 24, 7, 1, 21, '#96704a');
    characterLayerBox(c, 22, 3, 4, 3, moss);
    characterLayerBox(c, 23, 2, 2, 2, mossLight);
    characterLayerBox(c, 21, 4, 2, 2, leaf);
    characterLayerBox(c, 26, 4, 2, 2, moss);
    characterLayerBox(c, 24, 4, 1, 2, '#dcebb1');
    c.restore();
  }
}

function drawArcherLayer(c, dir, stride = 0) {
  const oliveDark = '#344229';
  const olive = '#4b5a35';
  const oliveLight = '#74844b';
  const leather = '#6e4b34';
  const leatherLight = '#9a6a45';
  const wood = '#7a5537';
  const string = '#d7c8a1';
  if (dir === 'S') {
    characterLayerBox(c, 7, 11, 3, 7, leather);
    characterLayerBox(c, 7, 11, 1, 6, '#936a4a');
    characterLayerBox(c, 7, 9, 1, 3, '#d9e4c0');
    characterLayerBox(c, 9, 8, 1, 3, '#d9e4c0');
    characterLayerBox(c, 11, 4, 9, 3, olive);
    characterLayerBox(c, 13, 4, 4, 2, oliveLight);
    characterLayerBox(c, 10, 7, 2, 4, olive);
    characterLayerBox(c, 20, 7, 2, 4, olive);
    characterLayerBox(c, 12, 5, 7, 1, oliveDark);
    characterLayerBox(c, 12, 12, 6, 2, oliveDark);
    characterLayerBox(c, 11, 13, 10, 8, olive);
    characterLayerBox(c, 13, 14, 4, 5, oliveLight);
    characterLayerBox(c, 11, 18, 2, 2, oliveDark);
    characterLayerBox(c, 12, 14, 2, 2, leatherLight);
    characterLayerBox(c, 14, 16, 2, 2, leatherLight);
    characterLayerBox(c, 16, 18, 2, 2, leatherLight);
    characterLayerBox(c, 18, 20, 2, 1, leatherLight);
    characterLayerBox(c, 11, 21, 10, 2, leather);
    characterLayerBox(c, 15, 21, 2, 2, '#c08a54');
    characterLayerBox(c, 15, 21, 1, 1, '#eac080');
    characterLayerBox(c, 8, 14, 3, 6, olive);
    characterLayerBox(c, 21, 14, 3, 6, olive);
    characterLayerBox(c, 8, 14, 1, 3, oliveLight);
    characterLayerBox(c, 8, 19, 3, 2, leatherLight);
    characterLayerBox(c, 21, 19, 3, 2, leatherLight);
    c.save();
    c.translate(0, -stride);
    characterLayerBox(c, 25, 8, 1, 14, string);
    characterLayerBox(c, 26, 7, 1, 1, wood);
    characterLayerBox(c, 27, 7, 2, 2, wood);
    characterLayerBox(c, 28, 9, 2, 3, wood);
    characterLayerBox(c, 27, 12, 2, 6, wood);
    characterLayerBox(c, 28, 18, 2, 3, wood);
    characterLayerBox(c, 27, 21, 2, 2, wood);
    characterLayerBox(c, 26, 22, 1, 1, wood);
    characterLayerBox(c, 27, 7, 1, 1, '#a8794d');
    characterLayerBox(c, 26, 14, 2, 4, leather);
    c.restore();
  } else if (dir === 'N') {
    characterLayerBox(c, 7, 11, 3, 8, leather);
    characterLayerBox(c, 7, 11, 1, 7, '#936a4a');
    characterLayerBox(c, 7, 9, 1, 3, '#d9e4c0');
    characterLayerBox(c, 9, 8, 1, 3, '#d9e4c0');
    characterLayerBox(c, 10, 3, 11, 10, olive);
    characterLayerBox(c, 13, 4, 4, 6, oliveLight);
    characterLayerBox(c, 15, 4, 1, 6, '#5e6f3f');
    characterLayerBox(c, 12, 11, 7, 2, oliveDark);
    characterLayerBox(c, 11, 13, 10, 8, olive);
    characterLayerBox(c, 13, 14, 4, 5, oliveLight);
    characterLayerBox(c, 12, 14, 2, 2, leatherLight);
    characterLayerBox(c, 14, 16, 2, 2, leatherLight);
    characterLayerBox(c, 16, 18, 2, 2, leatherLight);
    characterLayerBox(c, 18, 20, 2, 1, leatherLight);
    characterLayerBox(c, 11, 21, 10, 2, leather);
    characterLayerBox(c, 15, 21, 2, 2, '#c08a54');
    characterLayerBox(c, 8, 14, 3, 6, olive);
    characterLayerBox(c, 21, 14, 3, 6, olive);
    characterLayerBox(c, 8, 14, 1, 3, oliveLight);
    characterLayerBox(c, 8, 19, 3, 2, leatherLight);
    characterLayerBox(c, 21, 19, 3, 2, leatherLight);
    c.save();
    c.translate(0, -stride);
    characterLayerBox(c, 25, 8, 1, 14, string);
    characterLayerBox(c, 26, 7, 1, 1, wood);
    characterLayerBox(c, 27, 7, 2, 2, wood);
    characterLayerBox(c, 28, 9, 2, 3, wood);
    characterLayerBox(c, 27, 12, 2, 6, wood);
    characterLayerBox(c, 28, 18, 2, 3, wood);
    characterLayerBox(c, 27, 21, 2, 2, wood);
    characterLayerBox(c, 26, 22, 1, 1, wood);
    characterLayerBox(c, 27, 7, 1, 1, '#a8794d');
    characterLayerBox(c, 26, 14, 2, 4, leather);
    c.restore();
  } else {
    characterLayerBox(c, 9, 11, 3, 7, leather);
    characterLayerBox(c, 9, 11, 1, 6, '#936a4a');
    characterLayerBox(c, 9, 9, 1, 2, '#d9e4c0');
    characterLayerBox(c, 11, 8, 1, 3, '#d9e4c0');
    characterLayerBox(c, 10, 4, 7, 4, olive);
    characterLayerBox(c, 11, 3, 7, 2, oliveLight);
    characterLayerBox(c, 10, 7, 2, 4, oliveDark);
    characterLayerBox(c, 13, 5, 1, 2, olive);
    characterLayerBox(c, 13, 12, 4, 2, oliveDark);
    characterLayerBox(c, 13, 13, 6, 8, olive);
    characterLayerBox(c, 16, 14, 2, 5, oliveLight);
    characterLayerBox(c, 13, 18, 1, 2, oliveDark);
    characterLayerBox(c, 14, 14, 2, 2, leatherLight);
    characterLayerBox(c, 16, 16, 2, 2, leatherLight);
    characterLayerBox(c, 16, 18, 2, 2, leatherLight);
    characterLayerBox(c, 13, 21, 6, 2, leather);
    characterLayerBox(c, 17, 21, 1, 2, '#c08a54');
    characterLayerBox(c, 14, 14, 3, 6, olive);
    characterLayerBox(c, 16, 14, 1, 3, oliveLight);
    characterLayerBox(c, 14, 19, 3, 2, leatherLight);
    characterLayerBox(c, 17, 16, 5, 2, olive);
    characterLayerBox(c, 20, 16, 2, 2, leatherLight);
    c.save();
    c.translate(0, -stride);
    characterLayerBox(c, 21, 8, 1, 14, string);
    characterLayerBox(c, 22, 7, 1, 1, wood);
    characterLayerBox(c, 23, 7, 2, 2, wood);
    characterLayerBox(c, 24, 9, 2, 3, wood);
    characterLayerBox(c, 23, 12, 2, 6, wood);
    characterLayerBox(c, 24, 18, 2, 3, wood);
    characterLayerBox(c, 23, 21, 2, 2, wood);
    characterLayerBox(c, 22, 22, 1, 1, wood);
    characterLayerBox(c, 23, 7, 1, 1, '#a8794d');
    characterLayerBox(c, 22, 14, 2, 4, leather);
    c.restore();
  }
}

function drawTankLayer(c, dir, stride = 0) {
  const plateDark = '#2e3742';
  const plate = '#4c5865';
  const plateLight = '#768390';
  const ridge = '#a8b3bc';
  const copper = '#b27a4a';
  const shieldDark = '#1a2b3a';
  const shield = '#2d4d64';
  const shieldLight = '#4c7693';
  if (dir === 'S') {
    c.save();
    c.translate(0, -stride);
    characterLayerBox(c, 4, 15, 7, 8, shieldDark);
    characterLayerBox(c, 5, 14, 5, 2, shield);
    characterLayerBox(c, 5, 16, 5, 7, shield);
    characterLayerBox(c, 6, 23, 3, 1, shield);
    characterLayerBox(c, 7, 24, 1, 1, shield);
    characterLayerBox(c, 6, 15, 3, 2, shieldLight);
    characterLayerBox(c, 7, 18, 2, 2, '#c28a54');
    characterLayerBox(c, 7, 18, 1, 1, '#e6b67a');
    c.restore();
    characterLayerBox(c, 10, 13, 12, 8, plate);
    characterLayerBox(c, 15, 14, 2, 7, ridge);
    characterLayerBox(c, 12, 14, 3, 5, plateLight);
    characterLayerBox(c, 11, 19, 10, 2, plateDark);
    characterLayerBox(c, 11, 20, 10, 1, copper);
    characterLayerBox(c, 7, 13, 5, 5, plate);
    characterLayerBox(c, 8, 14, 3, 2, plateLight);
    characterLayerBox(c, 7, 17, 5, 1, copper);
    characterLayerBox(c, 20, 13, 5, 5, plate);
    characterLayerBox(c, 21, 14, 3, 2, plateLight);
    characterLayerBox(c, 20, 17, 5, 1, copper);
    characterLayerBox(c, 8, 18, 3, 4, plate);
    characterLayerBox(c, 21, 18, 3, 4, plate);
    characterLayerBox(c, 8, 22, 3, 2, plateDark);
    characterLayerBox(c, 21, 22, 3, 2, plateDark);
    characterLayerBox(c, 11, 21, 10, 3, '#5a4036');
    characterLayerBox(c, 11, 21, 3, 3, plate);
    characterLayerBox(c, 17, 21, 4, 3, plate);
    characterLayerBox(c, 11, 23, 10, 1, copper);
    characterLayerBox(c, 11, 4, 10, 3, plate);
    characterLayerBox(c, 11, 7, 2, 5, plate);
    characterLayerBox(c, 19, 7, 2, 5, plate);
    characterLayerBox(c, 14, 3, 4, 2, plateLight);
    characterLayerBox(c, 13, 5, 3, 3, ridge);
    characterLayerBox(c, 11, 7, 1, 5, plateDark);
    characterLayerBox(c, 20, 7, 1, 5, plateDark);
    characterLayerBox(c, 12, 6, 8, 1, copper);
    characterLayerBox(c, 12, 9, 1, 4, plate);
    characterLayerBox(c, 19, 9, 1, 4, plate);
    characterLayerBox(c, 13, 12, 6, 1, plate);
  } else if (dir === 'N') {
    c.save();
    c.translate(0, -stride);
    characterLayerBox(c, 4, 15, 7, 8, shieldDark);
    characterLayerBox(c, 5, 14, 5, 2, shield);
    characterLayerBox(c, 5, 16, 5, 7, shield);
    characterLayerBox(c, 6, 23, 3, 1, shield);
    characterLayerBox(c, 7, 24, 1, 1, shield);
    characterLayerBox(c, 6, 15, 3, 2, shieldLight);
    characterLayerBox(c, 7, 18, 2, 2, '#c28a54');
    characterLayerBox(c, 7, 18, 1, 1, '#e6b67a');
    c.restore();
    characterLayerBox(c, 10, 13, 12, 8, plate);
    characterLayerBox(c, 15, 14, 1, 7, ridge);
    characterLayerBox(c, 12, 14, 3, 5, plateLight);
    characterLayerBox(c, 11, 19, 10, 2, plateDark);
    characterLayerBox(c, 11, 20, 10, 1, copper);
    characterLayerBox(c, 7, 13, 5, 5, plate);
    characterLayerBox(c, 8, 14, 3, 2, plateLight);
    characterLayerBox(c, 7, 17, 5, 1, copper);
    characterLayerBox(c, 20, 13, 5, 5, plate);
    characterLayerBox(c, 21, 14, 3, 2, plateLight);
    characterLayerBox(c, 20, 17, 5, 1, copper);
    characterLayerBox(c, 8, 18, 3, 4, plate);
    characterLayerBox(c, 21, 18, 3, 4, plate);
    characterLayerBox(c, 8, 22, 3, 2, plateDark);
    characterLayerBox(c, 21, 22, 3, 2, plateDark);
    characterLayerBox(c, 11, 21, 10, 3, '#5a4036');
    characterLayerBox(c, 11, 21, 3, 3, plate);
    characterLayerBox(c, 17, 21, 4, 3, plate);
    characterLayerBox(c, 11, 23, 10, 1, copper);
    characterLayerBox(c, 11, 4, 10, 8, plate);
    characterLayerBox(c, 14, 3, 4, 2, plateLight);
    characterLayerBox(c, 13, 5, 3, 3, ridge);
    characterLayerBox(c, 15, 6, 1, 5, plateDark);
    characterLayerBox(c, 11, 7, 1, 5, plateDark);
    characterLayerBox(c, 20, 7, 1, 5, plateDark);
    characterLayerBox(c, 12, 12, 8, 1, copper);
  } else {
    c.save();
    c.translate(0, -stride);
    characterLayerBox(c, 19, 15, 7, 8, shieldDark);
    characterLayerBox(c, 20, 15, 5, 8, shield);
    characterLayerBox(c, 21, 23, 3, 1, shield);
    characterLayerBox(c, 22, 24, 1, 1, shield);
    characterLayerBox(c, 21, 16, 3, 2, shieldLight);
    characterLayerBox(c, 22, 19, 2, 2, '#c28a54');
    characterLayerBox(c, 22, 19, 1, 1, '#e6b67a');
    c.restore();
    characterLayerBox(c, 13, 13, 6, 8, plate);
    characterLayerBox(c, 16, 14, 2, 5, plateLight);
    characterLayerBox(c, 13, 19, 6, 2, plateDark);
    characterLayerBox(c, 13, 21, 6, 1, copper);
    characterLayerBox(c, 13, 22, 6, 2, '#5a4036');
    characterLayerBox(c, 13, 22, 3, 2, plate);
    characterLayerBox(c, 11, 13, 3, 4, plate);
    characterLayerBox(c, 15, 13, 4, 4, plateLight);
    characterLayerBox(c, 11, 16, 3, 1, copper);
    characterLayerBox(c, 15, 16, 4, 1, copper);
    characterLayerBox(c, 15, 17, 3, 5, plate);
    characterLayerBox(c, 15, 22, 3, 2, plateDark);
    characterLayerBox(c, 11, 4, 9, 3, plate);
    characterLayerBox(c, 13, 3, 5, 1, plateLight);
    characterLayerBox(c, 14, 5, 3, 2, ridge);
    characterLayerBox(c, 11, 6, 3, 6, plateDark);
    characterLayerBox(c, 13, 6, 6, 1, copper);
    characterLayerBox(c, 17, 6, 1, 3, plateLight);
    characterLayerBox(c, 14, 9, 2, 3, plate);
    characterLayerBox(c, 14, 12, 4, 1, plate);
  }
}

const LAYER_DRAWERS = {
  mage: drawMageLayer,
  druid: drawDruidLayer,
  archer: drawArcherLayer,
  tank: drawTankLayer
};

function makeLayerCanvas(w = 32, h = 32) {
  if (typeof document === 'undefined') throw new Error('El render de capas necesita un canvas del navegador');
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function mirrorLayerCanvas(src) {
  const out = makeLayerCanvas(src.width, src.height);
  const c = out.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.translate(src.width, 0);
  c.scale(-1, 1);
  c.drawImage(src, 0, 0);
  return out;
}

const baseLayerCache = new Map();
const appearanceLayerCache = new Map();
const compositeLayerCache = new Map();
const outlinedLayerCache = new WeakMap();

function normalizeLayerDirection(dir) {
  return DIRECTION_SET.has(dir) ? dir : 'S';
}

function normalizeLayerStride(stride) {
  const value = Math.round(Number(stride) || 0);
  return Math.max(-1, Math.min(1, value));
}

function layerSourceDirection(dir) {
  return dir === 'W' ? 'E' : dir;
}

// Oeste refleja el perfil este. Norte también se refleja para que el arma
// y el escudo sigan en la misma mano al pasar de frente a espalda.
function layerNeedsMirror(dir) {
  return dir === 'W' || dir === 'N';
}

function rawBaseLayer(dir, stride = 0) {
  const key = `${dir}:${stride}`;
  if (baseLayerCache.has(key)) return baseLayerCache.get(key);
  const c = makeLayerCanvas();
  drawBase(c.getContext('2d'), layerSourceDirection(dir), stride);
  const result = layerNeedsMirror(dir) ? mirrorLayerCanvas(c) : c;
  baseLayerCache.set(key, result);
  return result;
}

function rawAppearanceLayer(archetype, dir, stride = 0) {
  const key = `${archetype}:${dir}:${stride}`;
  if (appearanceLayerCache.has(key)) return appearanceLayerCache.get(key);
  const c = makeLayerCanvas();
  LAYER_DRAWERS[archetype](c.getContext('2d'), layerSourceDirection(dir), stride);
  const result = layerNeedsMirror(dir) ? mirrorLayerCanvas(c) : c;
  appearanceLayerCache.set(key, result);
  return result;
}

function rawCompositeLayer(archetype, dir, stride = 0) {
  const key = `${archetype}:${dir}:${stride}`;
  if (compositeLayerCache.has(key)) return compositeLayerCache.get(key);
  const c = makeLayerCanvas();
  const x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(rawBaseLayer(dir, stride), 0, 0);
  if (archetype !== 'base') x.drawImage(rawAppearanceLayer(archetype, dir, stride), 0, 0);
  compositeLayerCache.set(key, c);
  return c;
}

function withCharacterOutline(src) {
  if (outlinedLayerCache.has(src)) return outlinedLayerCache.get(src);
  const w = src.width;
  const h = src.height;
  const out = makeLayerCanvas(w, h);
  const x = out.getContext('2d');
  x.drawImage(src, 0, 0);
  const img = x.getImageData(0, 0, w, h);
  const data = img.data;
  const copy = new Uint8ClampedArray(data);
  const alphaAt = (px, py) => {
    if (px < 0 || py < 0 || px >= w || py >= h) return 0;
    return copy[(py * w + px) * 4 + 3];
  };
  for (let y = 0; y < h; y++) {
    for (let px = 0; px < w; px++) {
      if (copy[(y * w + px) * 4 + 3] !== 0) continue;
      if (alphaAt(px - 1, y) || alphaAt(px + 1, y) || alphaAt(px, y - 1) || alphaAt(px, y + 1)) {
        const i = (y * w + px) * 4;
        data[i] = 14;
        data[i + 1] = 20;
        data[i + 2] = 27;
        data[i + 3] = 255;
      }
    }
  }
  x.putImageData(img, 0, 0);
  outlinedLayerCache.set(src, out);
  return out;
}

/** Devuelve el sprite final (base + capa, con contorno) para una apariencia y rumbo. */
export function getCharacterSpriteCanvas(appearance, direction, stride = 0) {
  const dir = normalizeLayerDirection(direction);
  const walk = normalizeLayerStride(stride);
  const archetype = appearance === 'base' || VARIANT_SET.has(appearance) ? appearance : 'base';
  return withCharacterOutline(rawCompositeLayer(archetype, dir, walk));
}

/** Devuelve sólo la capa de apariencia, sin contorno, para animar su entrada sobre la base. */
export function getCharacterLayerCanvas(archetype, direction, stride = 0) {
  if (!VARIANT_SET.has(archetype)) return null;
  return rawAppearanceLayer(archetype, normalizeLayerDirection(direction), normalizeLayerStride(stride));
}
