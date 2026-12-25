# La guerra de las croquetas

Juego de estrategia y humor para dos jugadores, cada uno en su dispositivo. Página estática, sin instalación ni cuentas.

La conexión usa servidores MQTT públicos (EMQX y HiveMQ): lo que se envía (nombre del jugador y jugadas) no es privado, así que mejor usar un mote.

Incluye [MQTT.js](https://github.com/mqttjs/MQTT.js) 5.10.1 (licencia MIT) en `mqtt.min.js`.
