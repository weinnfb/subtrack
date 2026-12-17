import { getNextRenewalDate } from '../components/upcomingRenewals.js';
import { getServiceName, getServiceCategoryId } from './serviceHelpers.js';

export function filterSubscriptions(subscriptions, category) {
    if (category === 'all') {
        return subscriptions;
    }

    return subscriptions.filter(subscription => {
        return getServiceCategoryId(subscription.service_id) === category;
    });
};

export function sortSubscriptions(subscriptions, sortBy) {
    const sortedSubscriptions = [...subscriptions];

    if (sortBy === 'name') {
        sortedSubscriptions.sort((a, b) => {
            const nameA = getServiceName(a.service_id);
            const nameB = getServiceName(b.service_id);
    
            return nameA.localeCompare(nameB);
        });
    } else if (sortBy === 'low-to-high-price') {
        sortedSubscriptions.sort((a, b) => {
            return a.price - b.price;
        });
    } else if (sortBy === 'high-to-low-price') {
        sortedSubscriptions.sort((a, b) => {
            return b.price - a.price;
        });
    } else if (sortBy === 'next-payment') {
        sortedSubscriptions.sort((a, b) => {
            return getNextRenewalDate(a).getTime()
                - getNextRenewalDate(b).getTime();
        });
    }

    return sortedSubscriptions;
};

export function searchSubscriptions(subscriptions, searchQuery) {
    if (searchQuery === '') {
        return subscriptions;
    }

    return subscriptions.filter(subscription =>
        getServiceName(subscription.service_id)
            .toLowerCase()
            .includes(searchQuery.toLowerCase())
    );
};