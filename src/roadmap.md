# Roadmap de PokerMaster

## Fase 0: Configuración Base
- [x] Configurar `phphone.json` con el nombre, paquete (`com.pokermaster.app`) y permisos necesarios.
- [x] Definir la estructura de carpetas dentro de `src/` (motor, vistas, estilos, base de datos).
- [x] Inicializar esquema base en **SQLite3** (tablas para sesiones, jugadores, saldos, manos e historial de entrenamiento).

## Fase 1: Núcleo Compartido (Motor de Póker + Cartas CSS)
- [x] Implementar baraja estándar de 52 cartas y algoritmo de mezcla en PHP.
- [x] Implementar evaluador de manos de póker (carta alta hasta escalera real) y desempates.
- [x] Implementar máquina de estados de la mano: *Pre-flop, Flop, Turn, River, Showdown*.
- [x] Implementar gestión de turnos, ciegas (*blinds*), bote (*pot*), *side pots* y acciones (`fold`, `check`, `call`, `bet`, `raise`, `all-in`).
- [x] Diseñar componente visual de **cartas con CSS** (frente, reverso, palos, animaciones básicas).
- [x] Diseñar vista base de la mesa de póker adaptable a pantalla móvil.

## Fase 2: Entrenador con IA (BYOK + Probabilidades)
- [x] Crear pantalla de configuración de **API Key (BYOK)** y selector de cantidad de asientos contra la IA.
- [x] Implementar tabla/calculadora de probabilidades según las cartas iniciales y comunitarias.
- [x] Construir el adaptador de IA en PHP: enviar únicamente el estado visible de cada asiento IA (sin revelar las cartas del jugador).
- [x] Conectar decisiones de la IA (`fold`, `call`, `raise`, `all-in`) al motor de turnos.
- [x] Guardar partidas, decisiones y resultados de entrenamiento en **SQLite3**.
- [ ] Crear vista de historial/resumen para revisar decisiones tomadas.

## Fase 3: Salón de Juegos (Multijugador y Admin)
- [x] Implementar creación de sala con rol de **Administrador**.
- [x] Implementar panel de Admin para asignar/recargar/ajustar fichas y elegir moneda de referencia.
- [x] Generar enlace de invitación (y/o QR) para que otros dispositivos se unan a la mesa.
- [x] Implementar sincronización de estado entre dispositivos (red local / P2P sin costo de servidor).
- [x] Implementar flujo completo de partida multijugador entre dispositivos.
- [x] Implementar modo **La Guayabita** (dado en CSS, reglas configurables por el Admin y bote/casado).

## Fase 4: Pulido y Empaquetado
- [x] Pruebas en dispositivo real con `phphone serve` y `phphone run android --release`.
- [ ] Ajustes de UX móvil (vibración/notificaciones opcionales vía `Device.php`).
- [ ] Compilación de APK/AAB de lanzamiento (`phphone build apk --release`).
- [ ] Opción discreta de apoyo (Buy Me a Coffee) destacando que Pokermaster es 100% gratis, sin anuncios ni compra de fichas (en Opciones y/o aviso sutil tras varias manos).
- [ ] Capacitación en texto dentro de Training con ejemplos prácticos y glosario de términos profesionales (VPIP, PFR, 3-Bet, C-Bet, Push/Fold, Pot Odds, SPR, GTO, Semi-farol, etc.) para aprender el vocabulario y la lógica del poker real.

## Fase 5: Expansión de Juegos (Casino, Regionales y Baraja Española)
- [ ] **Arquitectura multi-baraja:** Desacoplar el componente de cartas CSS para soportar tanto baraja inglesa (52 cartas) como baraja española (40/48 cartas: Oros, Copas, Espadas, Bastos).
- [ ] **Juegos de Casino:** Implementar **Blackjack (21)** y **Baccarat** reutilizando el sistema de apuestas, fichas y turnos del Salón.
- [ ] **Juegos Regionales / Colombianos:** Implementar **51 / Bajando** y **Apuntado** con reglas configurables por el Admin.
- [ ] **Juegos con Baraja Española:** Implementar **Corona de Oros**, **21 (Baraja Española)** y **Tute**.
