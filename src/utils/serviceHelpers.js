import { services } from '../store/servicesStore.js';

export function getServiceName(serviceId) {
    const selectedService = services.find(service => {
        return service.id === serviceId;
    });

    return selectedService?.name ?? 'Unknown service';
};

export function getServiceCategoryId(serviceId) {
    const selectedService = services.find(service => {
        return service.id === serviceId;
    });

    return selectedService?.category_id ?? null;
}