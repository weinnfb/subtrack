import { supabase } from "../lib/supabaseClient";

export async function getSubscriptions() {
    const {data, error} = await supabase
    .from ('subscriptions')
    .select('id, user_id, service_id, plan_name, price, currency, billing_cycle, next_payment_date, status, notes');

    if(error){
        throw error
    }

    return data
};

export async function createSubscription(subscriptionData) {
    const { data: authData, error: authError } =
        await supabase.auth.getUser();

    if (authError) {
        throw authError;
    }

    if (!authData.user) {
        throw new Error('User is not authenticated');
    }

    const { data, error } = await supabase
        .from('subscriptions')
        .insert({
            ...subscriptionData,
            user_id: authData.user.id
        })
        .select()
        .single();

    if (error) {
        throw error;
    }

    return data;
}