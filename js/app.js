let paginaActual = 1;

function mostrarMensaje(texto) {
  document.getElementById("mensaje").textContent = texto;
}

async function cargarSubforos() {
  const contenedor = document.getElementById("lista-subforos");
  const sortBy = document.getElementById("orden-campo").value;
  const order = document.getElementById("orden-dir").value;

  try {
    const resultado = await obtenerSubforos(paginaActual, 5, sortBy, order);
    contenedor.textContent = "";

    if (resultado.data.length === 0) {
      contenedor.textContent = "Todavía no hay subforos.";
    }

    resultado.data.forEach(function (sf) {
      const tarjeta = document.createElement("div");
      tarjeta.className = "subforo";

      const titulo = document.createElement("h3");
      titulo.textContent = sf.name;

      const descripcion = document.createElement("p");
      descripcion.textContent = sf.description;

      const info = document.createElement("small");
      info.textContent =
        sf.postCount + " posts · Última actividad: " +
        new Date(sf.lastActivityAt).toLocaleString();

      const btnEditar = document.createElement("button");
      btnEditar.textContent = "Editar descripción";
      btnEditar.addEventListener("click", async function () {
        const nueva = prompt("Nueva descripción:", sf.description);
        if (nueva === null) return;
        try {
          await editarSubforo(sf.name, nueva);
          mostrarMensaje("Descripción actualizada");
          cargarSubforos();
        } catch (error) {
          mostrarMensaje("Error: " + error.message);
        }
      });
            const btnVer = document.createElement("button");
      btnVer.textContent = "Ver posts";
      btnVer.addEventListener("click", function () {
        abrirSubforo(sf.name);
      });

      tarjeta.append(titulo, descripcion, info, btnEditar, btnVer);
      contenedor.appendChild(tarjeta);
    });

    const p = resultado.pagination;
    document.getElementById("info-pagina").textContent =
      "Página " + p.page + " de " + p.totalPages;
    document.getElementById("btn-anterior").disabled = !p.hasPrev;
    document.getElementById("btn-siguiente").disabled = !p.hasNext;
  } catch (error) {
    contenedor.textContent = "Error: " + error.message;
  }
}

document.getElementById("btn-anterior").addEventListener("click", function () {
  paginaActual--;
  cargarSubforos();
});

document.getElementById("btn-siguiente").addEventListener("click", function () {
  paginaActual++;
  cargarSubforos();
});

document.getElementById("orden-campo").addEventListener("change", function () {
  paginaActual = 1;
  cargarSubforos();
});

document.getElementById("orden-dir").addEventListener("change", function () {
  paginaActual = 1;
  cargarSubforos();
});

document.getElementById("btn-crear").addEventListener("click", async function () {
  const name = document.getElementById("nuevo-nombre").value.trim();
  const description = document.getElementById("nuevo-desc").value.trim();

  if (!/^[a-z0-9-]{3,40}$/.test(name)) {
    mostrarMensaje("El nombre debe tener de 3 a 40 caracteres: solo minúsculas, números y guiones.");
    return;
  }
  if (description === "") {
    mostrarMensaje("La descripción es obligatoria.");
    return;
  }

  try {
    await crearSubforo(name, description);
    document.getElementById("nuevo-nombre").value = "";
    document.getElementById("nuevo-desc").value = "";
    paginaActual = 1;
    mostrarMensaje("Subforo creado");
    cargarSubforos();
  } catch (error) {
    mostrarMensaje("Error: " + error.message);
  }
});

cargarSubforos();