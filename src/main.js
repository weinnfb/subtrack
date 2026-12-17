import './style.css';
import 'flatpickr/dist/themes/dark.css';

import { createSidebar, initializeSidebarSearch } from './components/sidebar';
import { updateActiveLink } from './navigations/activeLinks';
import { renderPage, getCurrentPage } from './navigations/router';
import { initializeIcons } from './utils/icons.js';
import {
  createSubscriptionModal,
  initializeSubscriptionModal
} from './components/subscriptionModal.js';

import { getCategories } from './api/categories.js';
import { setCategories } from './store/categoriesStore.js';
import { getServices } from './api/services.js';
import { setServices } from './store/servicesStore.js';
import { getSubscriptions } from './api/subscriptions.js';
import { setSubscriptions } from './store/subscriptionsStore.js';


async function initializeApp() {
  try {
    const data = await getCategories();
    setCategories(data);
  } catch (error) {
    console.error('Failed to load categories:', error);
  }

  try {
    const data = await getServices();
    setServices(data);
  } catch (error) {
    console.error('Failed to load services:', error);
  }

  try {
    const data = await getSubscriptions()
    setSubscriptions(data);
  } catch (error) {
    console.error('Failed to load subscriptions:', error);
  }

  document.documentElement.dataset.theme = 'dark';

  document.querySelector('#app').innerHTML = `
        <div class="flex h-screen overflow-hidden bg-[var(--color-background)] p-4 gap-4">

            ${createSidebar()}

            <main
                id="page-content"
                class="flex-1 p-8 min-h-0 overflow-y-auto"
            ></main>

            ${createSubscriptionModal()}

        </div>
    `;

  updateActiveLink();
  renderPage();
  initializeIcons();
  initializeSidebarSearch();
  initializeSubscriptionModal();

  window.addEventListener('hashchange', updateActiveLink);
  window.addEventListener('hashchange', renderPage);

  document.addEventListener('subscription-added', () => {
    if (getCurrentPage() === '#dashboard') {
      renderPage();
    }
  });
}

initializeApp();