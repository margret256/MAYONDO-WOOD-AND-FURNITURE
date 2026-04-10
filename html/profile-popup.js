function createProfileModal() {
  if (document.getElementById('profile-modal')) return;

  const modalHtml = `
    <div id="profile-modal" class="hidden fixed inset-0 z-50 items-center justify-center bg-surface-dark/60 px-4 py-8">
      <div class="w-full max-w-xl rounded-3xl bg-surface p-8 shadow-2xl border border-surface-variant relative">
        <button id="close-profile-modal" class="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface font-bold">×</button>
        <h2 class="text-2xl font-bold text-on-surface mb-4">Edit Profile</h2>
        <div class="grid gap-4">
          <div class="flex items-center gap-4">
            <img id="modal-profile-preview" class="w-20 h-20 rounded-full object-cover border border-outline-variant" src="" alt="Profile Preview" />
            <div class="flex-1">
              <label class="block text-xs uppercase tracking-[0.2em] text-on-surface-variant mb-2">Profile Photo URL</label>
              <input id="modal-photo-url" class="w-full rounded-xl border border-outline-variant bg-surface-container-lowest p-3 text-sm text-on-surface" type="url" placeholder="Paste image URL here" />
            </div>
          </div>
          <div>
            <label class="block text-xs uppercase tracking-[0.2em] text-on-surface-variant mb-2">Display Name</label>
            <input id="modal-full-name" class="w-full rounded-xl border border-outline-variant bg-surface-container-lowest p-3 text-sm text-on-surface" type="text" placeholder="Artisan Admin" />
          </div>
          <div class="flex items-center justify-end gap-3 pt-4 border-t border-surface-variant/50">
            <button id="cancel-profile-modal" class="px-5 py-3 rounded-full bg-surface-container-low text-on-surface-variant font-semibold hover:bg-surface-container-high transition">Cancel</button>
            <button id="save-profile-btn" class="px-5 py-3 rounded-full bg-primary text-on-primary font-semibold hover:opacity-90 transition">Save Changes</button>
          </div>
        </div>
      </div>
    </div>
  `;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = modalHtml;
  document.body.appendChild(wrapper.firstElementChild);
}

function showAlert(message) {
  window.alert(message);
}

async function fetchJson(url, options = {}) {
  if (options.body && typeof options.body === 'object') {
    options.headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    options.body = JSON.stringify(options.body);
  }

  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Request failed.');
  }
  return data;
}

let currentProfile = null;

function updateProfileUI(profile) {
  document.querySelectorAll('[data-profile-name]').forEach((element) => {
    element.textContent = profile.full_name || 'Artisan Admin';
  });
  document.querySelectorAll('[data-profile-title]').forEach((element) => {
    element.textContent = profile.role || 'Master Craftsman';
  });
  document.querySelectorAll('[data-profile-picture]').forEach((element) => {
    if (element.tagName === 'IMG') {
      element.src = profile.photo_url || element.src;
    }
  });
}

function openProfileModal() {
  const fullName = document.getElementById('modal-full-name');
  const photoUrl = document.getElementById('modal-photo-url');
  const photoPreview = document.getElementById('modal-profile-preview');
  const defaultImage = document.querySelector('[data-profile-picture]')?.src || '';

  fullName.value = currentProfile?.full_name || '';
  photoUrl.value = currentProfile?.photo_url || '';
  photoPreview.src = currentProfile?.photo_url || defaultImage;

  const modal = document.getElementById('profile-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function closeProfileModal() {
  const modal = document.getElementById('profile-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

async function loadProfile() {
  try {
    currentProfile = await fetchJson('/api/profile');
    updateProfileUI(currentProfile);
  } catch (error) {
    console.error(error);
    showAlert('Unable to load profile information.');
  }
}

async function saveProfileChanges() {
  const fullName = document.getElementById('modal-full-name')?.value.trim();
  const photoUrl = document.getElementById('modal-photo-url')?.value.trim();

  if (!fullName && !photoUrl) {
    showAlert('Please enter a name or photo URL.');
    return;
  }

  try {
    const updated = await fetchJson('/api/profile', {
      method: 'PUT',
      body: {
        fullName,
        photoUrl
      }
    });
    currentProfile = updated;
    updateProfileUI(currentProfile);
    closeProfileModal();
    showAlert('Profile updated successfully.');
  } catch (error) {
    console.error(error);
    showAlert(error.message);
  }
}

function attachProfileEvents() {
  document.querySelectorAll('[data-profile-open]').forEach((trigger) => {
    trigger.addEventListener('click', openProfileModal);
  });

  document.getElementById('close-profile-modal')?.addEventListener('click', closeProfileModal);
  document.getElementById('cancel-profile-modal')?.addEventListener('click', closeProfileModal);
  document.getElementById('save-profile-btn')?.addEventListener('click', saveProfileChanges);
  document.getElementById('modal-photo-url')?.addEventListener('input', (event) => {
    const preview = document.getElementById('modal-profile-preview');
    if (preview) {
      preview.src = event.target.value || document.querySelector('[data-profile-picture]')?.src || '';
    }
  });
  document.getElementById('profile-modal')?.addEventListener('click', (event) => {
    if (event.target.id === 'profile-modal') {
      closeProfileModal();
    }
  });
}

window.addEventListener('DOMContentLoaded', () => {
  createProfileModal();
  attachProfileEvents();
  loadProfile();
});
