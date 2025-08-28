// productos.js
const API_URL = "http://localhost:3000/api/productos";
const API_IMG_URL = "http://localhost:3000/api/imagenes/productos";

// Referencias al DOM
const form = document.getElementById("productoForm");
const id_producto = document.getElementById("id_producto");
const nombre = document.getElementById("nombre");
const descripcion = document.getElementById("descripcion");
const categoria = document.getElementById("categoria");
const stock = document.getElementById("stock");
const precio = document.getElementById("precio");
const imagen = document.getElementById("imagen");
const contenedorCards = document.getElementById("productosContainer");
const previewImagen = document.getElementById("previewImagen");

// --- Autenticación ---
function verificarSesion() {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Sesión inválida ❌");
    window.location.href = "login.html";
  }
}
verificarSesion();

document.getElementById("cerrarSesion").addEventListener("click", () => {
  localStorage.removeItem("token");
  window.location.href = "login.html";
});

// --- Cargar productos ---
async function cargarProductos() {
  try {
    const response = await fetch(API_URL);
    const productos = await response.json();

    contenedorCards.innerHTML = "";
    productos.forEach((producto) => mostrarProducto(producto));
  } catch (error) {
    console.error("Error al cargar productos:", error);
  }
}

// --- Mostrar producto ---
function mostrarProducto(producto) {
  const div = document.createElement("div");
  div.classList.add("card");

  div.innerHTML = `
    <img src="${API_IMG_URL}/${producto.imagen || "default.png"}" alt="${
    producto.nombre
  }" />
    <h3>${producto.nombre}</h3>
    <p>${producto.descripcion}</p>
    <p><b>Categoría:</b> ${producto.categoria}</p>
    <p><b>Stock:</b> ${producto.stock}</p>
    <p><b>Precio:</b> $${producto.precio}</p>
    <button onclick="editarProducto(${producto.id_producto})">Editar</button>
    <button onclick="eliminarProducto(${
      producto.id_producto
    })">Eliminar</button>
  `;

  contenedorCards.appendChild(div);
}

// --- Subir imagen ---
async function subirImagen(file, idProd) {
  const formData = new FormData();
  formData.append("imagen", file);

  try {
    const response = await fetch(`${API_IMG_URL}/${idProd}`, {
      method: "POST",
      body: formData,
    });
    if (!response.ok) throw new Error("Error al subir imagen");
    const data = await response.json();
    return data.imagenUrl;
  } catch (error) {
    console.error("Error al subir imagen:", error);
    return null;
  }
}

// --- Guardar producto ---
async function guardarProducto(e) {
  e.preventDefault();

  const producto = {
    nombre: nombre.value,
    descripcion: descripcion.value,
    categoria: categoria.value,
    stock: parseInt(stock.value),
    precio: parseFloat(precio.value),
  };

  let url = API_URL;
  let method = "POST";

  if (id_producto.value) {
    url += `/${id_producto.value}`;
    method = "PUT";
  }

  try {
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(producto),
    });

    const data = await res.json();

    // Subir imagen si se seleccionó
    if (imagen.files[0]) {
      await subirImagen(imagen.files[0], data.id_producto);
    }

    alert("✅ Producto guardado con éxito");
    form.reset();
    previewImagen.style.display = "none";
    cargarProductos();
  } catch (error) {
    console.error("Error al guardar producto:", error);
    alert("❌ Hubo un error al guardar el producto");
  }
}

form.addEventListener("submit", guardarProducto);

// --- Editar producto ---
async function editarProducto(idProd) {
  try {
    const res = await fetch(`${API_URL}/${idProd}`);
    const producto = await res.json();

    id_producto.value = producto.id_producto;
    nombre.value = producto.nombre;
    descripcion.value = producto.descripcion;
    categoria.value = producto.categoria;
    stock.value = producto.stock;
    precio.value = producto.precio;

    previewImagen.src = `${API_IMG_URL}/${producto.imagen}`;
    previewImagen.style.display = "block";
  } catch (error) {
    console.error("Error al cargar producto:", error);
  }
}

// --- Eliminar producto ---
async function eliminarProducto(idProd) {
  if (!confirm("¿Seguro que quieres eliminar este producto?")) return;

  try {
    await fetch(`${API_URL}/${idProd}`, { method: "DELETE" });
    alert("✅ Producto eliminado");
    cargarProductos();
  } catch (error) {
    console.error("Error al eliminar producto:", error);
    alert("❌ Error al eliminar producto");
  }
}

// --- Preview de imagen seleccionada ---
imagen.addEventListener("change", () => {
  const file = imagen.files[0];
  if (file) {
    previewImagen.src = URL.createObjectURL(file);
    previewImagen.style.display = "block";
  }
});

// --- Inicialización ---
cargarProductos();
