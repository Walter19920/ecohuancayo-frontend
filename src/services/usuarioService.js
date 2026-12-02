import api from "../api/axiosClient";
import { normalizarRol } from "../utils/validaciones";
import {
  PAGINA_AUXILIAR,
  normalizarPaginado,
  parametrosPaginados,
} from "../utils/paginacion";

/** GET /usuarios paginado (solo ADMIN). Devuelve { items, total, pagina, ... }. */
export async function listarUsuarios(opciones = {}) {
  const { data } = await api.get("/usuarios", {
    params: parametrosPaginados(opciones),
  });
  return normalizarPaginado(data);
}

/** GET /usuarios recorriendo todas las páginas. Devuelve la lista completa. */
export async function listarTodosLosUsuarios() {
  const primera = await listarUsuarios(PAGINA_AUXILIAR);
  const usuarios = [...primera.items];
  const totalPaginas = Number(primera.total_paginas) || 0;

  for (let pagina = 2; pagina <= totalPaginas; pagina += 1) {
    const respuesta = await listarUsuarios({
      pagina,
      tamanio_pagina: PAGINA_AUXILIAR.tamanio_pagina,
    });
    usuarios.push(...respuesta.items);
  }

  return [
    ...new Map(
      usuarios.map((usuario) => [usuario.id_usuario, usuario]),
    ).values(),
  ];
}

/** POST /usuarios (solo ADMIN) */
export async function crearUsuario(payload) {
  const { data } = await api.post("/usuarios", {
    id_empleado: Number(payload?.id_empleado),
    correo: String(payload?.correo ?? "").trim(),
    password: String(payload?.password ?? ""),
    rol: normalizarRol(payload?.rol) || "OPERADOR",
  });
  return data;
}

/** PATCH /usuarios/{id_usuario}/estado (solo ADMIN) */
export async function cambiarEstadoUsuario(idUsuario, estado) {
  const { data } = await api.patch(`/usuarios/${Number(idUsuario)}/estado`, {
    estado: Boolean(estado),
  });
  return data;
}

/** PATCH /usuarios/{id_usuario}/password (solo ADMIN) */
export async function cambiarPasswordUsuario(idUsuario, nuevaPassword) {
  const { data } = await api.patch(`/usuarios/${Number(idUsuario)}/password`, {
    nueva_password: String(nuevaPassword ?? ""),
  });
  return data;
}

/** GET /usuarios/solicitudes-contrasena (solo ADMIN) */
export async function listarSolicitudesContrasena() {
  const { data } = await api.get("/usuarios/solicitudes-contrasena");
  return Array.isArray(data) ? data : [];
}

/** PATCH /usuarios/solicitudes-contrasena/{id}/atender (solo ADMIN) */
export async function atenderSolicitudContrasena(idSolicitud) {
  const { data } = await api.patch(
    `/usuarios/solicitudes-contrasena/${Number(idSolicitud)}/atender`,
  );
  return data;
}
