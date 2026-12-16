export const services = [];

export function setServices(data){
    services.splice(0, services.length, ...data)
};