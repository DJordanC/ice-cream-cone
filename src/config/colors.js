const COLORS = {
  bgTop:        0xffc7dd,
  bgMid:        0xffe0ec,
  bgBottom:     0xb8e0e8,
  bgDeep:       0x9ac7d6,
  fresa:        0xff5c8a,
  fresaLight:   0xff9db8,
  mantecado:    0xfff3c4,
  mantecadoLight: 0xfffbe8,
  chocolate:    0x8b4a2b,
  chocolateLight: 0xc27a4f,
  cono:         0xd9a56a,
  conoDark:     0xa8743f,
  conoLine:     0x8a5a2b,
  
  // Nuevos colores para los siropes
  siropeChocolate: 0x4a2c11,
  siropeFresa:     0xff2e63,
  siropeCaramelo:  0xd97a1a,

  chispasChocolate: 0x3d1f0f,
  chispasColores: [0xff5c8a, 0xffd93d, 0x6bcb77, 0x4d96ff, 0xb46bff],
  white:        0xffffff,
  success:      0x4dd48a,
  danger:       0xff5252,
  warning:      0xffb347,
  gold:         0xffd93d,
  sparkle: [0xffffff, 0xffe0f0, 0xfff7c4],
};

const CSS = (n) => '#' + n.toString(16).padStart(6, '0');