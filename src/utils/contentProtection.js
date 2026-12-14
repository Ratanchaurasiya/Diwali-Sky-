const NON_TEXT_INPUT_TYPES = new Set([
  'button',
  'submit',
  'reset',
  'checkbox',
  'radio',
  'range',
  'file',
  'image',
]);

const MEDIA_SELECTOR = 'img, picture, svg, video, canvas, a';

let activeCleanup = null;

function getElementFromTarget(target) {
  if (!target) return null;
  if (target instanceof Element) return target;
  if (target instanceof Node && target.parentElement) return target.parentElement;
  return null;
}

export function isEditableTarget(target) {
  const element = getElementFromTarget(target);
  if (!element) return false;

  if (element.isContentEditable) return true;

  const tagName = element.tagName;
  if (tagName === 'TEXTAREA' || tagName === 'SELECT' || tagName === 'OPTION') {
    return true;
  }

  if (tagName === 'INPUT') {
    const inputType = (element.getAttribute('type') || 'text').toLowerCase();
    return !NON_TEXT_INPUT_TYPES.has(inputType);
  }

  return Boolean(element.closest('[contenteditable="true"], [contenteditable=""]'));
}

function clearNonEditableSelection() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (isEditableTarget(document.activeElement)) return;

  const selection = window.getSelection?.();
  if (!selection || selection.isCollapsed) return;

  if (isEditableTarget(selection.anchorNode) || isEditableTarget(selection.focusNode)) {
    return;
  }

  try {
    selection.removeAllRanges();
  } catch {
    // Ignore browser-specific selection clearing errors
  }
}

function protectSingleElement(element) {
  if (!(element instanceof Element)) return;

  if (element.matches(MEDIA_SELECTOR) && element.getAttribute('draggable') !== 'false') {
    element.setAttribute('draggable', 'false');
  }

  if (element.tagName === 'VIDEO') {
    const current = element.getAttribute('controlsList') || '';
    if (!current.split(/\s+/).includes('nodownload')) {
      element.setAttribute('controlsList', current ? `${current} nodownload` : 'nodownload');
    }
  }
}

function protectMediaTree(root) {
  if (!root || typeof root.querySelectorAll !== 'function') {
    if (root instanceof Element) protectSingleElement(root);
    return;
  }

  if (root instanceof Element) {
    protectSingleElement(root);
  }

  const nodes = root.querySelectorAll(MEDIA_SELECTOR);
  for (let i = 0; i < nodes.length; i += 1) {
    protectSingleElement(nodes[i]);
  }
}

export function initContentProtection() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  if (activeCleanup) {
    return activeCleanup;
  }

  const handleContextMenu = (event) => {
    event.preventDefault();
  };

  const handleDragStart = (event) => {
    if (isEditableTarget(event.target)) return;
    event.preventDefault();
  };

  const handleSelectStart = (event) => {
    if (isEditableTarget(event.target)) return;
    event.preventDefault();
  };

  const handleSelectionChange = () => {
    clearNonEditableSelection();
  };

  const handleClipboardBlock = (event) => {
    if (isEditableTarget(event.target) || isEditableTarget(document.activeElement)) {
      return;
    }
    event.preventDefault();
    try {
      event.clipboardData?.clearData?.();
    } catch {
      // Ignore restricted clipboard access
    }
    clearNonEditableSelection();
  };

  const handleKeyDown = (event) => {
    if (isEditableTarget(event.target) || isEditableTarget(document.activeElement)) {
      return;
    }

    const key = (event.key || '').toLowerCase();
    const code = event.code || '';
    const hasPrimaryModifier = (event.ctrlKey || event.metaKey) && !event.altKey;

    const isCopyCutSelectAll =
      hasPrimaryModifier &&
      !event.shiftKey &&
      (key === 'c' ||
        key === 'x' ||
        key === 'a' ||
        code === 'KeyC' ||
        code === 'KeyX' ||
        code === 'KeyA');

    const isLegacyCopy =
      event.ctrlKey && !event.metaKey && !event.altKey && (key === 'insert' || code === 'Insert');

    if (isCopyCutSelectAll || isLegacyCopy) {
      event.preventDefault();
      event.stopPropagation();
      clearNonEditableSelection();
    }
  };

  protectMediaTree(document.body || document.documentElement);

  const observer = new MutationObserver((mutations) => {
    for (let i = 0; i < mutations.length; i += 1) {
      const addedNodes = mutations[i].addedNodes;
      for (let j = 0; j < addedNodes.length; j += 1) {
        const node = addedNodes[j];
        if (node instanceof Element) {
          protectMediaTree(node);
        }
      }
    }
  });

  if (document.documentElement) {
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
    });
  }

  document.addEventListener('contextmenu', handleContextMenu, true);
  document.addEventListener('dragstart', handleDragStart, true);
  document.addEventListener('selectstart', handleSelectStart, true);
  document.addEventListener('selectionchange', handleSelectionChange, true);
  document.addEventListener('copy', handleClipboardBlock, true);
  document.addEventListener('cut', handleClipboardBlock, true);
  document.addEventListener('keydown', handleKeyDown, true);

  activeCleanup = () => {
    observer.disconnect();
    document.removeEventListener('contextmenu', handleContextMenu, true);
    document.removeEventListener('dragstart', handleDragStart, true);
    document.removeEventListener('selectstart', handleSelectStart, true);
    document.removeEventListener('selectionchange', handleSelectionChange, true);
    document.removeEventListener('copy', handleClipboardBlock, true);
    document.removeEventListener('cut', handleClipboardBlock, true);
    document.removeEventListener('keydown', handleKeyDown, true);
    activeCleanup = null;
  };

  return activeCleanup;
}
