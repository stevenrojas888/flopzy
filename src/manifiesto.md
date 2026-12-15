# Manifiesto de PokerMaster

## Visión
**PokerMaster** es una aplicación móvil híbrida construida con **Phphone** (PHP 8.4 embebido, SQLite3, HTML5, CSS3 y JavaScript Vanilla) diseñada para jugar póker entre amigos/familiares y entrenar la toma de decisiones con Inteligencia Artificial, manteniendo **costo cero de infraestructura**.

---

## Principios Arquitectónicos

1. **Costo Cero de Infraestructura:**
   - **Sin servidores propios:** El dispositivo del administrador actúa como anfitrión en red local o se comunica mediante mecanismos P2P/ligeros sin costo.
   - **Bring Your Own Key (BYOK):** En el modo entrenador, el usuario aporta su propia API Key de IA. El historial y las partidas se guardan localmente en **SQLite3**.

2. **Dos Pilares de Producto:**
   - **Salón de Juegos (Multijugador Social):**
     - Partidas de póker estándar (Texas Hold'em) y **La Guayabita** (juego clásico de dado con bote/casado).
     - Rol de **Administrador** con control privado para asignar/ajustar saldo y fichas en distintas monedas (ej. pagos externos por Nequi/efectivo fuera de la app).
     - Invitación sencilla mediante enlace o código QR para unirse a la mesa.
     - La app **no procesa dinero real**; solo gestiona fichas virtuales.
   - **Entrenador con IA:**
     - Partida de 1 jugador contra asientos controlados por IA (cantidad de asientos configurable por el usuario).
     - **Juego justo (Sin trampas):** La IA nunca recibe el estado completo ni las cartas del jugador humano; solo recibe las cartas de sus propios asientos, las comunitarias, el bote y las apuestas para decidir (`fold`, `check`, `call`, `bet`, `raise`, `all-in`).
     - **Tabla de Probabilidades:** Visualización de probabilidades según las cartas repartidas para entrenar la toma de decisiones.
     - Persistencia de sesiones y manos de entrenamiento en **SQLite3**.

3. **Ligereza y Cero Assets Pesados:**
   - **Cartas 100% CSS:** Renderizado limpio con HTML/CSS y símbolos Unicode (`♠`, `♥`, `♦`, `♣`), sin cargar imágenes para la baraja.
   - **Vanilla Stack:** Sin dependencias pesadas de frontend ni compiladores externos; compatible de forma nativa con el motor Kie de Phphone.
