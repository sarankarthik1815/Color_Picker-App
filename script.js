const fileInput = document.getElementById("image");
const imagePreview = document.querySelector(".image-container img");
const errorMsg = document.getElementById("error");
const colorContainer = document.getElementById("color-container");
const pickColorBtn = document.getElementById("btnPicker");
const clearColorsBtn = document.getElementById("btnClear");

fileInput.addEventListener("change", (event) => {
  const [file] = event.target.files;
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    errorMsg.textContent = "Please select a valid image file.";
    event.target.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    imagePreview.src = reader.result;
    errorMsg.textContent = "";
  };
  reader.onerror = () => {
    errorMsg.textContent = "Could not read the selected image.";
  };
  reader.readAsDataURL(file);
});
if ("EyeDropper" in window) {
  const eyeDropper = new EyeDropper();
  pickColorBtn.onclick = async () => {
    try {
      const { sRGBHex } = await eyeDropper.open();
      const colors = JSON.parse(localStorage.getItem("colors")) || [];
      localStorage.setItem("colors", JSON.stringify([...colors, sRGBHex]));
      loadSelectedColors();
    } catch (error) {
      errorMsg.innerHTML = "Error: " + error.message;
    }
  };
} else {
  errorMsg.innerHTML = "Your browser doesn't support the EyeDropper API.";
  pickColorBtn.disabled = true;
}
const getContrastColor = (hexColor) => {
  const r = parseInt(hexColor.substr(1, 2), 16);
  const g = parseInt(hexColor.substr(3, 2), 16);
  const b = parseInt(hexColor.substr(5, 2), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 128 ? "#000000" : "#ffffff";
};

const loadSelectedColors = () => {
  const colors = JSON.parse(localStorage.getItem("colors")) || [];
  clearColorsBtn.disabled = colors.length === 0;
  colorContainer.innerHTML = colors.length
    ? colors
        .map(
          (color, index) =>
            `<button class='color' type='button' data-color-index='${index}' aria-label='Delete ${color}' style='color:${getContrastColor(color)};background:${color}'>${color}<span aria-hidden='true'>&times;</span></button>`,
        )
        .join("")
    : "Pick your favorite color";
};

colorContainer.addEventListener("click", (event) => {
  const colorButton = event.target.closest("[data-color-index]");
  if (!colorButton) return;

  const colors = JSON.parse(localStorage.getItem("colors")) || [];
  colors.splice(Number(colorButton.dataset.colorIndex), 1);
  localStorage.setItem("colors", JSON.stringify(colors));
  loadSelectedColors();
});

clearColorsBtn.onclick = () => {
  localStorage.removeItem("colors");
  loadSelectedColors();
};

loadSelectedColors();
