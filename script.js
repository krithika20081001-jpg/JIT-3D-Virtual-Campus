const world = document.getElementById('campusWorld');
const viewport = document.getElementById('viewport');
const search = document.getElementById('buildingSearch');
const buildings = [...document.querySelectorAll('.building')];
const panel = document.getElementById('infoPanel');
const title = document.getElementById('infoTitle');
const description = document.getElementById('infoText');
const zoomValue = document.getElementById('zoomValue');

let rotation = -28;
let zoom = window.innerWidth < 700 ? 0.52 : 0.78;
let dragging = false;
let startX = 0;
let startRotation = rotation;

function renderView() {
  world.style.transform = `rotateX(57deg) rotateZ(${rotation}deg) scale(${zoom})`;
  zoomValue.textContent = `ZOOM ${Math.round((zoom / (window.innerWidth < 700 ? 0.52 : 0.78)) * 100)}%`;
}

function openBuilding(building) {
  if (!building) return;

  buildings.forEach((item) => item.classList.remove('selected'));
  building.classList.add('selected');

  title.textContent = building.dataset.name || 'Campus Facility';
  description.textContent = building.dataset.info || 'Explore this campus facility.';
  panel.classList.add('open');
}

renderView();

// Use event delegation so clicks on the visible 3D faces, windows, signs,
// and roof are all handled by the same reliable click listener.
viewport.addEventListener('click', (event) => {
  const building = event.target.closest('.building');
  if (building) openBuilding(building);
});

document.getElementById('closePanel').addEventListener('click', () => {
  panel.classList.remove('open');
  buildings.forEach(item => item.classList.remove('selected'));
});

search.addEventListener('input', () => {
  const query = search.value.trim().toLowerCase();

  buildings.forEach((building) => {
    const matches = building.dataset.name.toLowerCase().includes(query);
    building.style.opacity = matches ? '1' : '0.22';
    building.style.pointerEvents = matches ? 'auto' : 'none';
  });
});

viewport.addEventListener('pointerdown', (event) => {
  if (event.target.closest('.building')) return;

  dragging = true;
  startX = event.clientX;
  startRotation = rotation;
  viewport.setPointerCapture(event.pointerId);
});

viewport.addEventListener('pointermove', (event) => {
  if (!dragging) return;

  rotation = startRotation + (event.clientX - startX) * 0.22;
  renderView();
});

function stopDragging() {
  dragging = false;
}

viewport.addEventListener('pointerup', stopDragging);
viewport.addEventListener('pointercancel', stopDragging);

viewport.addEventListener('wheel', (event) => {
  event.preventDefault();
  zoom = Math.min(1.12, Math.max(0.42, zoom - event.deltaY * 0.00045));
  renderView();
}, { passive: false });

document.getElementById('resetView').addEventListener('click', () => {
  rotation = -28;
  zoom = window.innerWidth < 700 ? 0.52 : 0.78;
  search.value = '';

  buildings.forEach((building) => {
    building.style.opacity = '1';
    building.style.pointerEvents = 'auto';
    building.classList.remove('selected');
  });

  panel.classList.remove('open');
  renderView();
});

window.addEventListener('resize', () => {
  if (zoom < 0.6 && window.innerWidth > 700) zoom = 0.78;
  renderView();
});
