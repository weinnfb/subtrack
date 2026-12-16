import { supabase } from "../lib/supabaseClient.js";

export async function getServices() {
    const { data, error } = await supabase
        .from('services')
        .select('id, name, category_id, logo_path, website_url, manage_url')
        .order('name');

    if (error) {
        throw error;
    }

    return data;
}