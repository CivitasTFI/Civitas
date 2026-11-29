import { once } from "node:events";
import { crearApp } from "../backend/src/app.ts";

export default async function prepararBackend({ provide }) {
  const servidor = crearApp().listen(0, "127.0.0.1");
  await once(servidor, "listening");

  const cerrar = () => new Promise((resolve, reject) => {
    servidor.close((error) => error ? reject(error) : resolve());
    servidor.closeAllConnections();
  });

  try {
    provide("civitasApiOrigin", `http://127.0.0.1:${servidor.address().port}`);
    return cerrar;
  } catch (error) {
    await cerrar();
    throw error;
  }
}
