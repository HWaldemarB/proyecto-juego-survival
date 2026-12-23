const VARIANTS = new Set(['mage', 'druid', 'archer', 'tank']);

/**
 * Dibuja las cuatro apariencias aprobadas con orientación de ocho-bit:
 * sur = frente, norte = espalda y este/oeste = perfil lateral.
 * El reflejo conserva la mano dominante desde cada punto de vista.
 */
export function drawCharacterVariant(ctx, cx, cy, s, player, currTile, isNight, archetype) {
  if (!VARIANTS.has(archetype)) return false;

  const dir = ['N', 'S', 'E', 'W'].includes(player.dir) ? player.dir : 'S';
  const isBack = dir === 'N';
  const isSide = dir === 'E' || dir === 'W';
  const flipX = dir === 'N' || dir === 'W';
  const u = Math.max(1.6, s / 18);
  const bob = (player.steps % 2 === 1) ? -u * 1.2 : 0;
  const px = Math.round(cx - u * 6);
  const py = Math.round(cy - u * 11 + bob);
  const box = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(px + u * x, py + u * y, u * w, u * h);
  };
  const sideFace = (skin, hair, cap, capLight) => {
    // Perfil hacia la derecha: cara estrecha, una sola ceja/ojito y nariz.
    box(4.1, 1.4, 4.8, 4.1, hair);
    box(5.2, 2.0, 3.2, 3.0, skin);
    box(4.0, 1.2, 5.5, 1.4, cap);
    box(4.0, 2.3, 1.4, 2.9, cap);
    box(7.5, 2.7, 0.8, 0.7, '#17202a');
    box(8.1, 3.1, 0.7, 0.8, capLight || skin);
  };

  const nowHurt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  ctx.save();
  // Al mirar al norte vemos el lado opuesto del cuerpo; al oeste se refleja el perfil este.
  if (flipX) {
    ctx.translate(cx * 2, 0);
    ctx.scale(-1, 1);
  }

  if (player.hurtFlashUntil && nowHurt < player.hurtFlashUntil) {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + u * 1.5, u * 9, u * 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (currTile?.isRiver) {
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy + u * 3, u * 6.5, u * 2.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + u * 4, isSide ? u * 4.8 : u * 5.5, u * 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isSide) {
    // Perfil más angosto y con zancada desplazada, para que no parezca un sprite frontal girado.
    const step = player.steps % 2 === 1 ? 0.75 : -0.25;
    box(4.1, 11.7 + step, 2.5, 2.8, '#292524');
    box(6.5, 11.7 - step, 2.4, 2.8, '#292524');
    box(4.1, 11.5 + step, 2.5, 1.0, '#57534e');
    box(6.5, 11.5 - step, 2.4, 1.0, '#57534e');

    if (archetype === 'mage') {
      box(3.6, 5.1, 6.0, 6.8, '#24204f');
      box(4.7, 5.2, 4.5, 5.8, '#37358a');
      box(3.8, 9.4, 5.7, 1.0, '#c9a84c');
      box(6.2, 6.0, 2.6, 3.6, '#37358a');
      sideFace('#f2d5a0', '#211c4a', '#37358a', '#f2d5a0');
      box(10.0, 2.8, 0.9, 8.2, '#76532f');
      box(9.3, 2.0, 2.3, 2.1, '#60a5fa');
      box(10.0, 1.2, 1.2, 1.1, '#bfdbfe');
      box(10.0, 3.0, 1.4, 1.4, '#2563eb');
    } else if (archetype === 'druid') {
      box(3.6, 5.1, 6.0, 6.8, '#354d30');
      box(4.6, 5.2, 4.7, 5.7, '#66834a');
      box(4.0, 9.4, 5.5, 1.0, '#805c38');
      box(6.5, 6.0, 2.4, 3.5, '#66834a');
      sideFace('#e9c99a', '#493923', '#66834a', '#84a85a');
      box(4.0, 0.6, 1.5, 1.2, '#b4d975');
      box(4.8, 0.1, 1.4, 1.1, '#84a85a');
      box(10.3, 2.8, 0.9, 8.2, '#76532f');
      box(9.5, 2.0, 1.9, 1.8, '#658d49');
      box(10.3, 1.0, 1.6, 1.6, '#a0cf65');
      box(9.7, 1.2, 1.3, 1.4, '#52783e');
      box(10.1, 0.5, 1.1, 1.2, '#d0eb83');
    } else if (archetype === 'archer') {
      box(3.6, 5.1, 6.0, 5.8, '#6a6336');
      box(4.6, 5.3, 4.7, 5.1, '#87904b');
      box(4.0, 9.0, 5.7, 0.9, '#5b3e2a');
      box(6.5, 6.0, 2.5, 3.2, '#6a6336');
      sideFace('#e8c99a', '#34452a', '#3f552e', '#7c9145');
      // El carcaj queda atrás de la silueta, y el arco en la mano que mira hacia delante.
      box(3.1, 3.0, 1.4, 5.1, '#633e2d');
      box(3.2, 1.7, 0.5, 1.8, '#e0bd70');
      box(3.9, 1.4, 0.5, 2.0, '#f0d586');
      ctx.strokeStyle = '#633e2d';
      ctx.lineWidth = Math.max(1, u * 0.8);
      ctx.beginPath();
      ctx.moveTo(px + u * 10.5, py + u * 2.2);
      ctx.quadraticCurveTo(px + u * 13.0, py + u * 6.0, px + u * 10.5, py + u * 9.9);
      ctx.stroke();
      ctx.strokeStyle = '#e0bd70';
      ctx.lineWidth = Math.max(1, u * 0.35);
      ctx.beginPath();
      ctx.moveTo(px + u * 10.5, py + u * 2.2);
      ctx.lineTo(px + u * 10.5, py + u * 9.9);
      ctx.stroke();
    } else if (archetype === 'tank') {
      box(3.3, 9.7, 6.3, 2.4, '#373b43');
      box(3.2, 5.1, 6.6, 5.7, '#58616d');
      box(4.0, 5.4, 5.4, 4.7, '#7b8794');
      box(6.1, 5.5, 1.2, 4.6, '#a9b3bc');
      // Escudo atrás y un único visor orientado hacia el frente del perfil.
      box(1.4, 6.0, 2.8, 4.6, '#31516b');
      box(1.9, 6.4, 1.7, 3.7, '#4c7593');
      box(2.4, 7.3, 0.8, 1.7, '#b7c4cf');
      box(4.0, 1.4, 4.9, 4.0, '#626b77');
      box(4.5, 0.5, 4.3, 1.6, '#7b8794');
      box(4.2, 2.5, 4.7, 1.5, '#47505c');
      box(7.7, 2.8, 1.1, 0.8, '#d6bd9a');
      box(9.7, 6.4, 1.0, 1.2, '#b58a55');
      box(10.2, 5.3, 0.7, 4.9, '#76532f');
      box(9.7, 4.7, 2.0, 1.3, '#626b77');
      box(10.0, 4.9, 1.4, 0.7, '#a9b3bc');
    }
  } else {
    // Frente/espalda: la silueta y equipo mantienen la proporción original del tile.
    box(3, 11.8, 2.3, 3, '#292524');
    box(6.8, 11.8, 2.3, 3, '#292524');
    box(3, 11.5, 2.3, 1.2, '#57534e');
    box(6.8, 11.5, 2.3, 1.2, '#57534e');

    if (archetype === 'mage') {
      box(2.2, 5, 7.8, 6.8, '#24204f');
      box(3.1, 5.1, 5.8, 5.9, '#37358a');
      box(2.4, 9.5, 2.2, 2.2, '#1d1b45');
      box(7.5, 9.5, 2.2, 2.2, '#1d1b45');
      box(1.2, 6, 2, 3.7, '#37358a');
      box(9, 6, 2, 3.7, '#37358a');
      box(3, 8.8, 6.2, 0.9, '#c9a84c');
      box(5.6, 5.2, 1.2, 4.7, '#9aa6ff');
      if (isBack) {
        // Capucha cerrada y costura de la capa: no hay piel ni ojos desde atrás.
        box(3.4, 1.5, 5.2, 3.7, '#211c4a');
        box(2.7, 1, 6.7, 1.7, '#211c4a');
        box(3.4, 0.1, 5.1, 1.5, '#37358a');
        box(4.1, 2.0, 3.8, 1.3, '#37358a');
        box(4.7, 4.0, 2.6, 0.6, '#9aa6ff');
      } else {
        box(3.4, 1.6, 5.2, 3.6, '#f2d5a0');
        box(2.7, 1, 6.7, 1.7, '#211c4a');
        box(3.4, 0.1, 5.1, 1.5, '#37358a');
        box(3, 2.9, 6, 0.8, '#211c4a');
        box(4.2, 2.9, 1, 0.8, '#17202a');
        box(6.8, 2.9, 1, 0.8, '#17202a');
      }
      box(11, 2.8, 0.9, 8.1, '#76532f');
      box(10.2, 2.1, 2.4, 2.1, '#60a5fa');
      box(10.8, 1.3, 1.2, 1.1, '#bfdbfe');
      box(10.7, 3, 1.4, 1.4, '#2563eb');
    } else if (archetype === 'druid') {
      box(2.2, 5, 7.8, 6.7, '#354d30');
      box(3.2, 5.2, 5.8, 5.8, '#66834a');
      box(2.2, 9.6, 2.4, 2, '#493923');
      box(7.6, 9.6, 2.4, 2, '#493923');
      box(1.2, 6.1, 2, 3.5, '#66834a');
      box(9, 6.1, 2, 3.5, '#66834a');
      box(3, 8.8, 6.2, 0.9, '#805c38');
      box(5.6, 5.2, 1.2, 4.5, '#9b774a');
      if (isBack) {
        box(3.4, 1.5, 5.2, 3.6, '#493923');
        box(2.8, 1.1, 6.4, 1.6, '#493923');
        box(3.2, 0.2, 5.8, 1.8, '#66834a');
        box(2.5, 0.7, 2.2, 1.1, '#84a85a');
        box(7.6, 0.2, 2.1, 1.1, '#84a85a');
        box(4.2, 0.5, 1.4, 1.1, '#b4d975');
        box(4.3, 3.8, 3.6, 0.8, '#66834a');
      } else {
        box(3.4, 1.6, 5.2, 3.6, '#e9c99a');
        box(2.8, 1.1, 6.4, 1.6, '#493923');
        box(3.2, 0.2, 5.8, 1.8, '#66834a');
        box(2.5, 0.7, 2.2, 1.1, '#84a85a');
        box(7.6, 0.2, 2.1, 1.1, '#84a85a');
        box(4.2, 0.5, 1.4, 1.1, '#b4d975');
        box(4.2, 2.9, 1, 0.8, '#17202a');
        box(6.8, 2.9, 1, 0.8, '#17202a');
      }
      box(6.8, 6.1, 1.3, 1.4, '#a6d96a');
      box(6.4, 6.4, 1.1, 0.7, '#d8ef9a');
      box(11.4, 2.8, 1.1, 8.2, '#76532f');
      box(10.7, 2.1, 2, 1.7, '#658d49');
      box(11.9, 1.1, 1.7, 1.6, '#a0cf65');
      box(10.3, 1.1, 1.7, 1.6, '#52783e');
      box(11.2, 0.5, 1.2, 1.3, '#d0eb83');
    } else if (archetype === 'archer') {
      box(3, 9.3, 2.6, 2.4, '#292b27');
      box(6.5, 9.3, 2.6, 2.4, '#292b27');
      box(2.4, 5, 7.2, 5.3, '#6a6336');
      box(3.1, 5.2, 5.8, 4.8, '#87904b');
      box(1.3, 5.8, 2.1, 3.9, '#6a6336');
      box(8.8, 5.8, 2.1, 3.9, '#6a6336');
      box(3, 8.7, 6.2, 0.9, '#5b3e2a');
      if (isBack) {
        box(3.2, 1.6, 5.6, 3.6, '#34452a');
        box(2.8, 1.1, 6.5, 1.7, '#3f552e');
        box(3.4, 0.3, 5.3, 1.2, '#7c9145');
        // Carcaj sobre la espalda, visible en la vista dorsal.
        box(8.7, 3.2, 1.7, 5.4, '#633e2d');
        box(8.9, 1.9, 0.5, 2.1, '#e0bd70');
        box(9.6, 1.5, 0.5, 2.2, '#f0d586');
        box(7.8, 2.4, 0.5, 1.8, '#e0bd70');
        // El arco sigue en su mano; el reflejo dorsal lo lleva al lado opuesto.
        ctx.strokeStyle = '#633e2d';
        ctx.lineWidth = Math.max(1, u * 0.8);
        ctx.beginPath();
        ctx.moveTo(px + u * 10.5, py + u * 2.2);
        ctx.quadraticCurveTo(px + u * 13.0, py + u * 6.0, px + u * 10.5, py + u * 9.9);
        ctx.stroke();
        ctx.strokeStyle = '#e0bd70';
        ctx.lineWidth = Math.max(1, u * 0.35);
        ctx.beginPath();
        ctx.moveTo(px + u * 10.5, py + u * 2.2);
        ctx.lineTo(px + u * 10.5, py + u * 9.9);
        ctx.stroke();
      } else {
        box(3.2, 1.6, 5.6, 3.6, '#e8c99a');
        box(2.3, 1.4, 1.7, 3.4, '#34452a');
        box(8.1, 1.4, 1.7, 3.4, '#34452a');
        box(2.8, 1.1, 6.5, 1.7, '#3f552e');
        box(3.4, 0.3, 5.3, 1.2, '#7c9145');
        box(4.2, 2.9, 1, 0.8, '#17202a');
        box(6.8, 2.9, 1, 0.8, '#17202a');
        box(4, 1.1, 0.9, 5.4, '#b58a55');
        box(4.9, 4.4, 3.5, 1, '#b58a55');
        box(9.4, 2.1, 1.8, 5.6, '#633e2d');
        box(9.7, 1.4, 1.2, 1.3, '#e0bd70');
        box(10.7, 3, 1.1, 1.5, '#9a6638');
        box(11.4, 4.3, 1, 1.7, '#e0bd70');
        box(11.8, 5.9, 1, 1.8, '#9a6638');
        box(11.3, 7.6, 1, 1.6, '#e0bd70');
        box(10.7, 9.1, 1.1, 1.5, '#9a6638');
        box(10.2, 1, 0.5, 1.5, '#e0bd70');
        box(10.8, 0.7, 0.5, 1.7, '#f0d586');
      }
    } else if (archetype === 'tank') {
      box(3, 9.8, 2.6, 2.1, '#373b43');
      box(6.5, 9.8, 2.6, 2.1, '#373b43');
      box(1.1, 5, 3.2, 4.6, '#626b77');
      box(8.1, 5, 3.2, 4.6, '#626b77');
      box(2.5, 5.1, 7.1, 5.8, '#58616d');
      box(3.2, 5.5, 5.7, 4.8, '#7b8794');
      box(3, 9.6, 6.2, 1.4, '#513d36');
      box(5.6, 5.5, 1.1, 4.5, '#a9b3bc');
      if (isBack) {
        // Placa trasera del yelmo; nada de piel o ranuras que parezcan ojos.
        box(3.2, 1.5, 5.7, 3.8, '#4e5965');
        box(2.7, 1.1, 6.7, 1.5, '#626b77');
        box(3.2, 0.3, 5.7, 1.2, '#7b8794');
        box(3, 2.7, 6.2, 1.2, '#47505c');
        box(4.0, 3.0, 4.0, 0.7, '#697582');
      } else {
        box(3.2, 1.5, 5.7, 3.8, '#d6bd9a');
        box(2.7, 1.1, 6.7, 1.5, '#626b77');
        box(3.2, 0.3, 5.7, 1.2, '#7b8794');
        box(3, 2.7, 6.2, 1.2, '#47505c');
        box(4, 3, 1, 0.7, '#d6bd9a');
        box(7.1, 3, 1, 0.7, '#d6bd9a');
      }
      box(0.1, 5.6, 2.3, 4.5, '#31516b');
      box(0.5, 6, 1.5, 3.6, '#4c7593');
      box(0.8, 7, 0.9, 1.7, '#b7c4cf');
      box(9.4, 6.3, 1.5, 1.4, '#b58a55');
    }
  }

  if (isNight) {
    box(9.8, 6.6, 1.8, 2.4, '#facc15');
    box(10.2, 7, 0.9, 1.4, '#fef08a');
  }
  ctx.restore();

  // Nombre y barra quedan siempre legibles, sin reflejarse con el personaje.
  ctx.save();
  const nameSize = Math.max(11, Math.round(s * 0.28));
  ctx.font = `bold ${nameSize}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  const barW = Math.max(28, Math.round(s * 0.85));
  const barH = Math.max(3, Math.round(s * 0.08));
  const barX = Math.round(cx - barW / 2);
  const barY = py - Math.max(6, Math.round(s * 0.18));
  ctx.fillStyle = '#000';
  ctx.fillText(player.name, cx + 1, barY - 3);
  ctx.fillStyle = '#4ade80';
  ctx.fillText(player.name, cx, barY - 4);
  ctx.fillStyle = '#000';
  ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(barX, barY, Math.round(barW * (player.hp / player.maxHp)), barH);
  ctx.restore();
  return true;
}
