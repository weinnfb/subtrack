import flatpickr from 'flatpickr';
import { createSubscriptionForm } from './subscriptionForm.js';
import { mockSubscriptions } from '../mocks/subscriptions.js';
import { services } from '../store/servicesStore.js';
import { categories } from '../store/categoriesStore.js';
import { escapeHTML } from '../utils/escapeHTML.js';

export function createSubscriptionModal() {
    return `
        <div
            id="subscription-modal-overlay"
            class="fixed inset-0 z-50 hidden items-center justify-center bg-black/70 p-4"
        >
            <div
                id="subscription-modal"
                class="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-2xl"
                role="dialog"
                aria-modal="true"
                aria-labelledby="subscription-modal-title"
            >
                <div class="flex items-center justify-between mb-6">
                    <h2
                        id="subscription-modal-title"
                        class="text-xl font-bold text-[var(--color-text)]"
                    >
                        New Subscription
                    </h2>

                    <button
                        type="button"
                        id="close-subscription-modal"
                        class="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
                        aria-label="Close modal"
                    >
                        <i data-lucide="x" class="h-5 w-5"></i>
                    </button>
                </div>

                ${createSubscriptionForm()}
            </div>
        </div>
    `;
}

export function initializeSubscriptionModal() {
    const modalOverlay = document.getElementById('subscription-modal-overlay');
    const closeButton = document.getElementById('close-subscription-modal');
    const subscriptionForm = document.getElementById('subscription-form');

    const cancelButton = modalOverlay.querySelector(
        '[data-action="cancel-subscription"]'
    );

    const serviceInput = document.getElementById('service-name');
    const serviceSuggestions = document.getElementById('service-suggestions');
    const categorySelect = document.getElementById('subscription-category');

    const datePicker = flatpickr('#next-payment-date', {
        dateFormat: 'Y-m-d',
        altInput: true,
        altFormat: 'M j, Y',
        disableMobile: true,
        allowInput: false,
        position: 'auto'
    });

    datePicker.altInput.id = 'next-payment-date-display';


    function hideServiceSuggestions() {
        serviceSuggestions.innerHTML = '';
        serviceSuggestions.classList.add('hidden');
    }

    function closeModal() {
        subscriptionForm.reset();
        datePicker.clear();
        hideServiceSuggestions();
    
        modalOverlay.classList.remove('flex');
        modalOverlay.classList.add('hidden');
    }

    function openModal() {
        modalOverlay.classList.remove('hidden');
        modalOverlay.classList.add('flex');
    }

    serviceInput.addEventListener('input', () => {
        categorySelect.value = '';

        const searchValue = serviceInput.value.toLowerCase().trim();

        if (searchValue === '') {
            hideServiceSuggestions();
            return;
        }

        const filteredServices = services
            .filter(service => {
                return service.name.toLowerCase().includes(searchValue);
            })
            .slice(0, 5);

        if (filteredServices.length === 0) {
            hideServiceSuggestions();
            return;
        }

        serviceSuggestions.innerHTML = filteredServices
            .map(service => `
                <button
                    type="button"
                    data-service-id="${escapeHTML(service.id)}"
                    class="w-full px-4 py-3 text-left text-sm
                           text-[var(--color-text)]
                           hover:bg-[var(--color-surface-hover)]
                           transition-colors cursor-pointer"
                >
                    ${escapeHTML(service.name)}
                </button>
            `)
            .join('');

        serviceSuggestions.classList.remove('hidden');
    });


    serviceSuggestions.addEventListener('click', (event) => {
        const button = event.target.closest('[data-service-id]');

        if (!button) return;

        const serviceId = button.dataset.serviceId;

        const selectedService = services.find(service => {
            return service.id === serviceId;
        });

        if (!selectedService) return;

        serviceInput.value = selectedService.name;

        const selectedCategory = categories.find(category => {
            return category.id === selectedService.category_id;
        });

        categorySelect.value = selectedCategory
            ? selectedCategory.name.toLowerCase()
            : '';

        hideServiceSuggestions();
    });


    document.addEventListener('click', (event) => {
        const openButton = event.target.closest(
            '[data-action="open-subscription-modal"]'
        );

        if (openButton) {
            openModal();
        }
    });


    closeButton.addEventListener('click', closeModal);
    cancelButton.addEventListener('click', closeModal);

    modalOverlay.addEventListener('click', (event) => {
        if (
            !serviceInput.contains(event.target) &&
            !serviceSuggestions.contains(event.target)
        ) {
            hideServiceSuggestions();
        }

        if (event.target === event.currentTarget) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (
            event.key === 'Escape' &&
            !modalOverlay.classList.contains('hidden')
        ) {
            closeModal();
        }
    });


    subscriptionForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const formData = new FormData(subscriptionForm);
        const priceValue = String(formData.get('price') ?? '').trim();

        const newSubscription = {
            id: crypto.randomUUID(),
            name: formData.get('serviceName').trim(),
            plan: formData.get('planName').trim(),
            price: Number(priceValue),
            currency: formData.get('currency'),
            status: 'active',
            category: formData.get('category'),
            billingCycle: formData.get('billingCycle'),
            nextPaymentDate: formData.get('nextPaymentDate'),
            notes: formData.get('notes').trim()
        };

        if (
            !newSubscription.name ||
            !newSubscription.plan ||
            !newSubscription.category ||
            priceValue === '' ||
            !Number.isFinite(newSubscription.price) ||
            newSubscription.price < 0 ||
            !newSubscription.nextPaymentDate
        ) {
            alert('Please enter valid subscription details.');
            return;
        }

        mockSubscriptions.push(newSubscription);

        document.dispatchEvent(
            new CustomEvent('subscription-added')
        );
        closeModal();
    });
}