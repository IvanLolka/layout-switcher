chrome.commands.onCommand.addListener(async (command) => {
  if (command !== 'switch-layout') return;

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab || !tab.id) return;
    if (tab.url?.startsWith('chrome://') || tab.url?.startsWith('edge://') || tab.url?.startsWith('about:')) return;

    await chrome.tabs.sendMessage(tab.id, { action: 'switchLayout' });
  } catch (error) {
    console.debug('LayoutSwitcher: Page not ready or restricted');
  }
});