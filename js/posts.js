let subforoActual = null;
let paginaPosts = 1;
let postActualId = null;

function mostrarVista(nombre) {
  document.getElementById("vista-subforos").hidden = nombre !== "subforos";
  document.getElementById("vista-posts").hidden = nombre !== "posts";
  document.getElementById("vista-detalle").hidden = nombre !== "detalle";
}

async function abrirSubforo(nombre) {
  subforoActual = nombre;
  paginaPosts = 1;
    document.getElementById("filtro-desde").value = "";
  document.getElementById("filtro-hasta").value = "";
  document.getElementById("filtro-imagen").value = "";
  document.getElementById("titulo-subforo").textContent = nombre;
  document.getElementById("desc-subforo").textContent = "";
  mostrarVista("posts");
  cargarPosts();

  try {
    const sf = await obtenerSubforo(nombre);
    document.getElementById("desc-subforo").textContent = sf.description;
  } catch (error) {
    mostrarMensaje("Error: " + error.message);
  }
}

// Dibuja un post (se usa en la lista y en el detalle)
function crearTarjetaPost(post, conBotonAbrir) {
  const tarjeta = document.createElement("div");
  tarjeta.className = "post";

  const titulo = document.createElement("h3");
  titulo.textContent = post.title;

  const contenido = document.createElement("p");
  contenido.textContent = post.content;

  tarjeta.append(titulo, contenido);

  if (post.imageUrl !== null) {
    const img = document.createElement("img");
    img.className = "imagen-post";
    img.src = post.imageUrl;
    img.alt = post.title;
    img.addEventListener("error", function () {
      const aviso = document.createElement("small");
      aviso.textContent = "Imagen no disponible";
      img.replaceWith(aviso);
    });
    tarjeta.appendChild(img);
  }

  const info = document.createElement("small");
  info.textContent =
    post.author + " · " + new Date(post.createdAt).toLocaleString() +
    " · 👍 " + post.likes + " · 👎 " + post.dislikes +
    " · 💬 " + post.commentCount;
  tarjeta.appendChild(info);

  if (conBotonAbrir) {
    const btnAbrir = document.createElement("button");
    btnAbrir.textContent = "Abrir";
    btnAbrir.addEventListener("click", function () {
      abrirPost(post.id);
    });
    tarjeta.appendChild(btnAbrir);
  }

  return tarjeta;
}

async function cargarPosts() {
  const contenedor = document.getElementById("lista-posts");
  contenedor.textContent = "Cargando...";

  try {
       const filtros = {
      page: paginaPosts,
      limit: 5,
      sortBy: document.getElementById("posts-orden-campo").value,
      order: document.getElementById("posts-orden-dir").value,
    };

    const desde = document.getElementById("filtro-desde").value;
    const hasta = document.getElementById("filtro-hasta").value;
    const imagen = document.getElementById("filtro-imagen").value;

    if (desde !== "") filtros.afterDate = desde;
    if (hasta !== "") filtros.beforeDate = hasta;
    if (imagen !== "") filtros.hasImage = imagen;

    const resultado = await obtenerPosts(subforoActual, filtros);
    contenedor.textContent = "";

    if (resultado.data.length === 0) {
      contenedor.textContent = "Este subforo todavía no tiene posts.";
    }

    resultado.data.forEach(function (post) {
      contenedor.appendChild(crearTarjetaPost(post, true));
    });

    const p = resultado.pagination;
    document.getElementById("posts-info-pagina").textContent =
      "Página " + p.page + " de " + Math.max(p.totalPages, 1);
    document.getElementById("posts-anterior").disabled = !p.hasPrev;
    document.getElementById("posts-siguiente").disabled = !p.hasNext;
  } catch (error) {
    contenedor.textContent = "Error: " + error.message;
  }
}

// ---------- Detalle del post ----------

async function abrirPost(id) {
  postActualId = id;
  mostrarVista("detalle");
  const contenedor = document.getElementById("detalle-post");
  contenedor.textContent = "Cargando...";

  try {
    const post = await obtenerPost(subforoActual, id);
    contenedor.textContent = "";
    contenedor.appendChild(crearTarjetaPost(post, false));
    contenedor.appendChild(crearBotonesPost(post));
    cargarComentarios(id);
  } catch (error) {
    contenedor.textContent = "Error: " + error.message;
  }
}

function crearBotonesPost(post) {
  const barra = document.createElement("div");
    barra.className = "acciones";

  const btnLike = document.createElement("button");
  btnLike.textContent = "👍 Like";
  btnLike.addEventListener("click", function () {
    reaccionar("like");
  });

  const btnDislike = document.createElement("button");
  btnDislike.textContent = "👎 Dislike";
  btnDislike.addEventListener("click", function () {
    reaccionar("dislike");
  });

  const btnEditar = document.createElement("button");
  btnEditar.textContent = "Editar";
  btnEditar.addEventListener("click", function () {
    editarPostActual(post);
  });

  const btnEliminar = document.createElement("button");
  btnEliminar.textContent = "Eliminar";
  btnEliminar.addEventListener("click", function () {
    eliminarPostActual();
  });

  barra.append(btnLike, btnDislike, btnEditar, btnEliminar);
  return barra;
}

async function reaccionar(tipo) {
  try {
    await reaccionarPost(subforoActual, postActualId, tipo);
    abrirPost(postActualId);
  } catch (error) {
    mostrarMensaje("Error: " + error.message);
  }
}

async function editarPostActual(post) {
  const title = prompt("Nuevo título:", post.title);
  if (title === null) return;
  const content = prompt("Nuevo contenido:", post.content);
  if (content === null) return;
  const imagen = prompt("URL de imagen (déjala vacía para quitarla):", post.imageUrl || "");
  if (imagen === null) return;

  if (title.trim() === "" || content.trim() === "") {
    mostrarMensaje("El título y el contenido no pueden estar vacíos.");
    return;
  }
  if (imagen.trim() !== "" && !/^https?:\/\//.test(imagen.trim())) {
    mostrarMensaje("La imagen debe empezar con http:// o https://");
    return;
  }

  try {
    await editarPost(subforoActual, postActualId, {
      title: title.trim(),
      content: content.trim(),
      imageUrl: imagen.trim() === "" ? null : imagen.trim(),
    });
    mostrarMensaje("Post actualizado");
    abrirPost(postActualId);
  } catch (error) {
    mostrarMensaje("Error: " + error.message);
  }
}

async function eliminarPostActual() {
  if (!confirm("¿Eliminar este post y sus comentarios? No se puede deshacer.")) return;

  try {
    await eliminarPost(subforoActual, postActualId);
    mostrarMensaje("Post eliminado");
    mostrarVista("posts");
    cargarPosts();
  } catch (error) {
    mostrarMensaje("Error: " + error.message);
  }
}

// ---------- Comentarios ----------

async function cargarComentarios(id) {
  const contenedor = document.getElementById("lista-comentarios");
  contenedor.textContent = "Cargando...";

  try {
    const comentarios = await obtenerComentarios(subforoActual, id);
    contenedor.textContent = "";

    if (comentarios.length === 0) {
      contenedor.textContent = "Aún no hay comentarios.";
      return;
    }

    comentarios.forEach(function (c) {
      const div = document.createElement("div");
      div.className = "comentario";

      const autor = document.createElement("strong");
      autor.textContent = c.author;

      const fecha = document.createElement("small");
      fecha.textContent = " · " + new Date(c.createdAt).toLocaleString();

      const texto = document.createElement("p");
      texto.textContent = c.content;

      div.append(autor, fecha, texto);
      contenedor.appendChild(div);
    });
  } catch (error) {
    contenedor.textContent = "Error: " + error.message;
  }
}

// ---------- Eventos fijos ----------

document.getElementById("btn-volver").addEventListener("click", function () {
  mostrarVista("subforos");
  cargarSubforos();
});

document.getElementById("btn-volver-posts").addEventListener("click", function () {
  mostrarVista("posts");
  cargarPosts();
});

document.getElementById("posts-anterior").addEventListener("click", function () {
  paginaPosts--;
  cargarPosts();
});

document.getElementById("posts-siguiente").addEventListener("click", function () {
  paginaPosts++;
  cargarPosts();
});

document.getElementById("posts-orden-campo").addEventListener("change", function () {
  paginaPosts = 1;
  cargarPosts();
});

document.getElementById("posts-orden-dir").addEventListener("change", function () {
  paginaPosts = 1;
  cargarPosts();
});

document.getElementById("btn-crear-post").addEventListener("click", async function () {
  const author = document.getElementById("post-autor").value.trim();
  const title = document.getElementById("post-titulo").value.trim();
  const content = document.getElementById("post-contenido").value.trim();
  const imagen = document.getElementById("post-imagen").value.trim();

  if (author === "" || title === "" || content === "") {
    mostrarMensaje("Autor, título y contenido son obligatorios.");
    return;
  }
  if (imagen !== "" && !/^https?:\/\//.test(imagen)) {
    mostrarMensaje("La imagen debe empezar con http:// o https://");
    return;
  }

  try {
    await crearPost(subforoActual, {
      title: title,
      content: content,
      author: author,
      imageUrl: imagen === "" ? null : imagen,
    });
    document.getElementById("post-titulo").value = "";
    document.getElementById("post-contenido").value = "";
    document.getElementById("post-imagen").value = "";
    paginaPosts = 1;
    mostrarMensaje("Post publicado");
    cargarPosts();
  } catch (error) {
    mostrarMensaje("Error: " + error.message);
  }
});

document.getElementById("btn-comentar").addEventListener("click", async function () {
  const author = document.getElementById("comentario-autor").value.trim();
  const content = document.getElementById("comentario-contenido").value.trim();

  if (author === "" || content === "") {
    mostrarMensaje("Autor y comentario son obligatorios.");
    return;
  }

  try {
    await crearComentario(subforoActual, postActualId, { author: author, content: content });
    document.getElementById("comentario-contenido").value = "";
    mostrarMensaje("Comentario publicado");
    abrirPost(postActualId);
  } catch (error) {
    mostrarMensaje("Error: " + error.message);
  }
});
document.getElementById("btn-filtrar").addEventListener("click", function () {
  const desde = document.getElementById("filtro-desde").value;
  const hasta = document.getElementById("filtro-hasta").value;

  if (desde !== "" && hasta !== "" && desde > hasta) {
    mostrarMensaje("La fecha 'Desde' no puede ser posterior a 'Hasta'.");
    return;
  }

  paginaPosts = 1;
  cargarPosts();
});

document.getElementById("btn-limpiar").addEventListener("click", function () {
  document.getElementById("filtro-desde").value = "";
  document.getElementById("filtro-hasta").value = "";
  document.getElementById("filtro-imagen").value = "";
  paginaPosts = 1;
  cargarPosts();
});