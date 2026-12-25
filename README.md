# La guerra de las croquetas

Batalla de cocina en tiempo real para dos jugadores, en ordenador, tableta o móvil. Página estática, sin instalación ni cuentas.

- `sim.js`: reglas, cartas y rival automático
- `models.js` y `view.js`: personajes y escenario en 3D
- `net.js`: conexión entre jugadores
- `main.js`: pantallas, controles, tutorial y sonido

Los jugadores se encuentran por servidores MQTT públicos (EMQX y HiveMQ) y, si pueden, pasan a una conexión directa WebRTC. Nada de eso es privado: mejor usar un mote.

Incluye [three.js](https://threejs.org) 0.160.1 y [MQTT.js](https://github.com/mqttjs/MQTT.js) 5.10.1, ambos con licencia MIT.