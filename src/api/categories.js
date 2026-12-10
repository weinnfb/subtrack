import { supabase } from '../lib/supabaseClient.js';

export async function getCategories() {
    const { data, error } = await supabase
        .from('categories')
        .select('id, name')
        .order('name');

    if (error) {
        throw error;
    }

    return data;
}