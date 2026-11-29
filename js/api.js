const API_URL = "https://157.245.161.37/api";

// ---------- Subforos ----------

async function obtenerSubforos(page = 1, limit = 10, sortBy = "lastActivity", order = "desc") {
  const params = new URLSearchParams({ page, limit, sortBy, order });
  const response = await fetch(`${API_URL}/subforums?${params}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "Error al cargar los subforos");
  }
  return data;
}

async function obtenerSubforo(name) {
  const response = await fetch(`${API_URL}/subforums/${name}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "No se pudo cargar el subforo");
  }
  return data;
}

async function crearSubforo(name, description) {
  const response = await fetch(`${API_URL}/subforums`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, description }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "No se pudo crear el subforo");
  }
  return data;
}

async function editarSubforo(name, description) {
  const response = await fetch(`${API_URL}/subforums/${name}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ description }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "No se pudo editar el subforo");
  }
  return data;
}

// ---------- Posts ----------

async function obtenerPosts(subforum, filtros = {}) {
  const params = new URLSearchParams(filtros);
  const response = await fetch(`${API_URL}/subforums/${subforum}/posts?${params}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "Error al cargar los posts");
  }
  return data;
}

async function obtenerPost(subforum, postId) {
  const response = await fetch(`${API_URL}/subforums/${subforum}/posts/${postId}`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "No se pudo cargar el post");
  }
  return data;
}

async function crearPost(subforum, post) {
  const response = await fetch(`${API_URL}/subforums/${subforum}/posts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(post),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "No se pudo crear el post");
  }
  return data;
}

async function editarPost(subforum, postId, cambios) {
  const response = await fetch(`${API_URL}/subforums/${subforum}/posts/${postId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cambios),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "No se pudo editar el post");
  }
  return data;
}

async function eliminarPost(subforum, postId) {
  const response = await fetch(`${API_URL}/subforums/${subforum}/posts/${postId}`, {
    method: "DELETE",
  });
  // 204 No Content: no hay JSON que leer cuando sale bien
  if (!response.ok) {
    const data = await response.json();
    throw new Error(data.error?.message || "No se pudo eliminar el post");
  }
}

// ---------- Reacciones ----------

async function reaccionarPost(subforum, postId, tipo) {
  // tipo es "like" o "dislike"
  const response = await fetch(
    `${API_URL}/subforums/${subforum}/posts/${postId}/${tipo}`,
    { method: "POST" }
  );
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "No se pudo registrar la reacción");
  }
  return data;
}

// ---------- Comentarios ----------

async function obtenerComentarios(subforum, postId) {
  const response = await fetch(`${API_URL}/subforums/${subforum}/posts/${postId}/comments`);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "No se pudieron cargar los comentarios");
  }
  return data;
}

async function crearComentario(subforum, postId, comentario) {
  const response = await fetch(`${API_URL}/subforums/${subforum}/posts/${postId}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(comentario),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || "No se pudo publicar el comentario");
  }
  return data;
}