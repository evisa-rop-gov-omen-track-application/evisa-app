const visaInput = document.getElementById('visaAppNo');
const docInput = document.getElementById('travelDocNo');
const nationalitySelect = document.getElementById('nationalitySelect');
const textVerificationInput = document.getElementById('textVerificationInput');
const captchaDisplay = document.getElementById('captchaDisplay');
const refreshCaptchaBtn = document.getElementById('refreshCaptchaBtn');
const checkBtn = document.getElementById('checkBtn');
const clearBtn = document.getElementById('clearBtn');
const errorSpan = document.getElementById('errorSpantrack');
const statusBox = document.getElementById('statusBox');
const resultTable = document.getElementById('resultTable');
const resultBody = document.getElementById('resultBody');
const localUploadInput = document.getElementById('localUploadInput');

const topRightBurgerBtn = document.getElementById('topRightBurgerBtn');
const topRightMenu = document.getElementById('topRightMenu');
const toggleDataTopBtn = document.getElementById('toggleDataTopBtn');
const uploadFromTopBtn = document.getElementById('uploadFromTopBtn');
const clearFromTopBtn = document.getElementById('clearFromTopBtn');

const bottomLeftBurgerBtn = document.getElementById('bottomLeftBurgerBtn');
const bottomLeftMenu = document.getElementById('bottomLeftMenu');
const toggleDataBottomBtn = document.getElementById('toggleDataBottomBtn');
const clearFromBottomBtn = document.getElementById('clearFromBottomBtn');

const STORAGE_KEYS = {
  visa: 'demo_visa_app_no',
  doc: 'demo_travel_doc_no',
  nationality: 'demo_nationality_code',
  verification: 'demo_text_verification',
  fileName: 'demo_uploaded_file_name'
};

let currentCaptcha = '';

function generateCaptcha() {
  currentCaptcha = String(Math.floor(1000 + Math.random() * 9000));
  if (captchaDisplay) captchaDisplay.textContent = currentCaptcha;
}

function getNationalityLabel(selectEl) {
  if (!selectEl) return 'ETHIOPIA';
  const selectedOpt = selectEl.options[selectEl.selectedIndex];
  return selectedOpt ? selectedOpt.textContent.trim() : selectEl.value;
}

function showStatus(type, message) {
  if (!statusBox) return;
  statusBox.style.display = 'block';
  if (type === 'error') {
    statusBox.style.background = '#fee2e2';
    statusBox.style.color = '#991b1b';
    statusBox.style.borderColor = '#991b1b';
  } else if (type === 'success') {
    statusBox.style.background = '#dcfce7';
    statusBox.style.color = '#166534';
    statusBox.style.borderColor = '#166534';
  } else {
    statusBox.style.background = '#e5e7eb';
    statusBox.style.color = '#111827';
    statusBox.style.borderColor = '#4f67c6';
  }
  statusBox.textContent = message;
}

function renderResultTable(visaValue, docValue, nationalityText, verificationValue, uploadedName = '') {
  if (!resultTable || !resultBody) return;

  const uploadLabel = uploadedName ? `Upload (${uploadedName})` : 'Upload';

  resultBody.innerHTML = `
    <tr class="resultRow">
      <td class="resultCellData">${visaValue}</td>
      <td class="resultCellData">${nationalityText}</td>
      <td class="resultCellData">${docValue}</td>
      <td class="resultCellData">${verificationValue}</td>
      <td class="resultCellData">Local Demo</td>
      <td class="resultCellData">
        <button type="button" id="tableUploadBtn" class="upload_action_btn">${uploadLabel}</button>
      </td>
    </tr>
  `;
  resultTable.style.display = 'table';

  const tableUploadBtn = document.getElementById('tableUploadBtn');
  tableUploadBtn?.addEventListener('click', () => {
    localUploadInput?.click();
  });
}

function loadSavedRecords() {
  const savedVisa = localStorage.getItem(STORAGE_KEYS.visa);
  const savedDoc = localStorage.getItem(STORAGE_KEYS.doc);
  const savedNationality = localStorage.getItem(STORAGE_KEYS.nationality);
  const savedVerification = localStorage.getItem(STORAGE_KEYS.verification);
  const savedFileName = localStorage.getItem(STORAGE_KEYS.fileName) || '';

  if (savedVisa !== null && visaInput) visaInput.value = savedVisa;
  if (savedDoc !== null && docInput) docInput.value = savedDoc;
  if (savedNationality !== null && nationalitySelect) nationalitySelect.value = savedNationality;
  if (savedVerification !== null && textVerificationInput) textVerificationInput.value = savedVerification;

  if (savedVisa && savedDoc && savedNationality && savedNationality !== 'NONE' && savedVerification) {
    renderResultTable(
      savedVisa,
      savedDoc,
      getNationalityLabel(nationalitySelect),
      savedVerification,
      savedFileName
    );
  }
}

textVerificationInput?.addEventListener('input', () => {
  if (!textVerificationInput) return;
  textVerificationInput.value = textVerificationInput.value.replace(/[^0-9]/g, '');
});

refreshCaptchaBtn?.addEventListener('click', () => {
  generateCaptcha();
  if (textVerificationInput) textVerificationInput.value = '';
});

generateCaptcha();
loadSavedRecords();

checkBtn?.addEventListener('click', () => {
  const visaValue = visaInput?.value.trim() || '';
  const docValue = docInput?.value.trim() || '';
  const nationalityValue = nationalitySelect?.value || 'NONE';
  const verificationValue = textVerificationInput?.value.trim() || '';

  if (errorSpan) errorSpan.textContent = '';

  if (!visaValue || !docValue || nationalityValue === 'NONE' || !verificationValue) {
    showStatus('error', 'Either the Visa Application Number or the Passport Details are incorrect።');
    if (resultTable) resultTable.style.display = 'none';
    return;
  }

  if (!/^[0-9]{4}$/.test(verificationValue) || verificationValue !== currentCaptcha) {
    showStatus('error', 'Either the Visa Application Number or the Passport Details are incorrect።');
    if (resultTable) resultTable.style.display = 'none';
    generateCaptcha();
    if (textVerificationInput) textVerificationInput.value = '';
    return;
  }

  localStorage.setItem(STORAGE_KEYS.visa, visaValue);
  localStorage.setItem(STORAGE_KEYS.doc, docValue);
  localStorage.setItem(STORAGE_KEYS.nationality, nationalityValue);
  localStorage.setItem(STORAGE_KEYS.verification, verificationValue);

  const savedFileName = localStorage.getItem(STORAGE_KEYS.fileName) || '';
  const nationalityText = getNationalityLabel(nationalitySelect);
  showStatus('success', `Visa Application: ${visaValue} | ${docValue} | ${nationalityText}`);
  renderResultTable(visaValue, docValue, nationalityText, verificationValue, savedFileName);
});

localUploadInput?.addEventListener('change', () => {
  const file = localUploadInput.files?.[0];
  if (!file) return;

  localStorage.setItem(STORAGE_KEYS.fileName, file.name);

  const savedVisa = localStorage.getItem(STORAGE_KEYS.visa) || visaInput?.value.trim() || '';
  const savedDoc = localStorage.getItem(STORAGE_KEYS.doc) || docInput?.value.trim() || '';
  const savedVerification = localStorage.getItem(STORAGE_KEYS.verification) || textVerificationInput?.value.trim() || '';
  const nationalityText = getNationalityLabel(nationalitySelect);

  renderResultTable(savedVisa, savedDoc, nationalityText, savedVerification, file.name);
  showStatus('success', `ፋይል ተመርጧል (Local ብቻ): ${file.name}`);
});

clearBtn?.addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEYS.visa);
  localStorage.removeItem(STORAGE_KEYS.doc);
  localStorage.removeItem(STORAGE_KEYS.nationality);
  localStorage.removeItem(STORAGE_KEYS.verification);
  localStorage.removeItem(STORAGE_KEYS.fileName);

  if (visaInput) visaInput.value = '';
  if (docInput) docInput.value = '';
  if (nationalitySelect) nationalitySelect.value = 'NONE';
  if (textVerificationInput) textVerificationInput.value = '';
  if (errorSpan) errorSpan.textContent = '';

  if (resultBody) resultBody.innerHTML = '';
  if (resultTable) resultTable.style.display = 'none';

  generateCaptcha();
  showStatus('info', 'ተጸድቷል (LocalStorage ተወግዷል)።');
});

function closeAllBurgerMenus() {
  topRightMenu?.classList.remove('open');
  bottomLeftMenu?.classList.remove('open');
}

function toggleLocalDemoData() {
  document.body.classList.toggle('data_hidden');
  closeAllBurgerMenus();
}

topRightBurgerBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  bottomLeftMenu?.classList.remove('open');
  topRightMenu?.classList.toggle('open');
});

bottomLeftBurgerBtn?.addEventListener('click', (e) => {
  e.stopPropagation();
  topRightMenu?.classList.remove('open');
  bottomLeftMenu?.classList.toggle('open');
});

document.addEventListener('click', closeAllBurgerMenus);

toggleDataTopBtn?.addEventListener('click', toggleLocalDemoData);
toggleDataBottomBtn?.addEventListener('click', toggleLocalDemoData);

uploadFromTopBtn?.addEventListener('click', () => {
  localUploadInput?.click();
  closeAllBurgerMenus();
});

clearFromTopBtn?.addEventListener('click', () => {
  clearBtn?.click();
  document.body.classList.remove('data_hidden');
  closeAllBurgerMenus();
});

clearFromBottomBtn?.addEventListener('click', () => {
  clearBtn?.click();
  document.body.classList.remove('data_hidden');
  closeAllBurgerMenus();
});
