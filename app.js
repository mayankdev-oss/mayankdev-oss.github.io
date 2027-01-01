const select = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

const menu = select('.menu');
const links = select('#links');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  links.classList.toggle('open', open);
  menu.querySelector('use').setAttribute('href', open ? '#x' : '#menu');
}
menu.onclick = () => toggleMenu(!links.classList.contains('open'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) toggleMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && links.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});

const screens = [
  ['chat-home', 'Chat with Kibi', 'Ask a question or attach your notes, slides or a PDF to study from them.'],
  ['pyq-explorer', 'Past papers', 'Choose a semester and exam, then add a paper to your chat.'],
  ['viva-practice', 'Viva practice', 'Choose an examiner, set the difficulty and start a mock oral exam.'],
  ['voice-call', 'Live voice call', 'Talk to Kibi in English or Hindi. Pause, interrupt or open the transcript.'],
  ['setup-welcome', 'First-time setup', 'Kibi checks your hardware and shows how much you need to download.']
];
function setImage(img, index) {
  const [file, title, description] = screens[index];
  img.src = 'assets/' + file + '.png';
  img.alt = title + ' in Kibi. ' + description;
}

const preview = select('.screenshot');
const steps = all('.steps details');
steps.forEach((step, index) => {
  step.addEventListener('toggle', () => {
    if (!step.open) return;
    steps.forEach(other => { if (other !== step) other.open = false; });
    setImage(preview.querySelector('img'), index + 1);
    preview.dataset.tour = index + 1;
  });
});

const modes = all('[data-mode]');
function setMode(mode) {
  modes.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
  steps.forEach(step => {
    const [student, builder] = step.querySelectorAll('p');
    student.hidden = mode !== 'student';
    builder.hidden = !student.hidden;
  });
  if (!steps.some(step => step.open)) steps[Number(preview.dataset.tour) - 1].open = true;
}
modes.forEach(button => button.onclick = () => setMode(button.dataset.mode));
setMode('student');

const tour = select('#tour');
let current = 0;
function slide(index) {
  current = (index + screens.length) % screens.length;
  const img = tour.querySelector('img');
  setImage(img, current);
  select('.full').href = img.src;
  select('#count').textContent = (current + 1) + ' / ' + screens.length;
  select('.caption h3').textContent = screens[current][1];
  select('.caption p').textContent = screens[current][2];
}
all('[data-tour]').forEach(button => button.onclick = () => {
  slide(Number(button.dataset.tour));
  tour.showModal();
});
select('.prev').onclick = () => slide(current - 1);
select('.next').onclick = () => slide(current + 1);
tour.onkeydown = event => {
  if (event.key === 'ArrowLeft') slide(current - 1);
  if (event.key === 'ArrowRight') slide(current + 1);
};

const setup = select('#download');
all('a[href="#download"]').forEach(link => link.onclick = event => {
  event.preventDefault();
  setup.showModal();
});
if (location.hash === '#download') setup.showModal();

// Keep the direct GitHub download intact. The guide stays in the current tab.
select('.actions .primary').addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  select('#download-label').textContent = 'Download again';
  setup.showModal();
});

const picker = select('#file');
select('#sha256').textContent = picker.dataset.sha256;
const result = select('#match');
const choose = select('#choose');
choose.onclick = () => picker.click();
picker.onchange = async () => {
  const file = picker.files[0];
  if (!file) return;
  picker.value = '';
  choose.disabled = true;
  result.dataset.state = 'waiting';
  result.textContent = 'Checking on this device…';
  try {
    if (file.size !== Number(picker.dataset.bytes)) {
      result.dataset.state = 'error';
      result.textContent = 'The file size differs from this release. Download the current installer before continuing.';
      return;
    }
    const digest = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
    const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    const matches = hash === picker.dataset.sha256;
    result.dataset.state = matches ? 'match' : 'error';
    result.textContent = matches
      ? 'Your file matches the current Kibi v0.2.0 installer.'
      : 'This file doesn’t match the current installer. Don’t run it.';
  } catch {
    result.dataset.state = 'error';
    result.textContent = 'Couldn’t read this file. Check the published checksum before continuing.';
  } finally {
    choose.disabled = false;
  }
};
setup.addEventListener('close', () => {
  result.textContent = '';
  setup.querySelector('details').open = false;
  select('#download-label').textContent = 'Download for Windows';
});
all('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  };
});

const copy = select('#copy-email');
let clearStatus;
copy.onclick = async () => {
  clearTimeout(clearStatus);
  const status = select('#status');
  const email = select('.contact a').textContent.trim();
  try {
    await navigator.clipboard.writeText(email);
    copy.classList.add('done');
    status.textContent = 'Email copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(select('.contact a'));
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    status.textContent = 'Email selected. Use Copy to save it.';
  }
  clearStatus = setTimeout(() => {
    copy.classList.remove('done');
    status.textContent = '';
  }, 2600);
};
