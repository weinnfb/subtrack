export const subscriptions = [];

export function setSubscriptions(data){
    subscriptions.splice(0, subscriptions.length, ...data)
}