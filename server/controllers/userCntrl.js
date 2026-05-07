import { supabase } from '../config/supabaseConfig.js';
import asyncHandler from 'express-async-handler';

const createUser = asyncHandler(async (req, res) => {
    console.log("Creating a user");

    let { email, name, image } = req.body;

    // Check if user exists
    const { data: existingUser, error: findError } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

    if (findError && findError.code !== 'PGRST116') { // PGRST116 is "no rows returned"
        throw new Error(findError.message);
    }

    if (!existingUser) {
        const { data: newUser, error: createError } = await supabase
            .from('users')
            .insert([{ email, name, image }])
            .select()
            .single();

        if (createError) throw new Error(createError.message);

        res.send({
            message: "User created successfully",
            user: newUser,
        });
    } else {
        res.status(201).send({
            message: "User already exists",
        });
    }
});

// bookvisit for residency
const bookVisit = asyncHandler(async (req, res) => {
    const { email, date } = req.body;
    const { id } = req.params; // residency id

    try {
        const { data: existingBooking, error: findError } = await supabase
            .from('bookings')
            .select('*')
            .eq('user_email', email)
            .eq('residency_id', id)
            .single();

        if (findError && findError.code !== 'PGRST116') throw new Error(findError.message);

        if (existingBooking) {
            res.status(400).json({ message: "Already booked" });
        } else {
            const { error: insertError } = await supabase
                .from('bookings')
                .insert([{ user_email: email, residency_id: id, visit_date: date }]);

            if (insertError) throw new Error(insertError.message);

            res.status(200).send({ message: "Booked successfully" });
        }
    } catch (error) {
        throw new Error(error.message);
    }
});

const getAllBookings = asyncHandler(async (req, res) => {
    const { email } = req.body;
    try {
        const { data: bookings, error } = await supabase
            .from('bookings')
            .select('residency_id, visit_date')
            .eq('user_email', email);

        if (error) throw new Error(error.message);

        // Format to match old Prisma structure where bookedVisits was an array of {id, date}
        const formattedBookings = {
            bookedVisits: bookings.map(b => ({ id: b.residency_id, date: b.visit_date }))
        };

        res.status(200).send(formattedBookings);
    } catch (error) {
        throw new Error(error.message);
    }
});

const cancelBooking = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const { id } = req.params; // residency id
    try {
        const { error } = await supabase
            .from('bookings')
            .delete()
            .eq('user_email', email)
            .eq('residency_id', id);

        if (error) throw new Error(error.message);

        res.status(200).send({ message: "Cancelled successfully" });
    } catch (error) {
        throw new Error(error.message);
    }
});

const toFav = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const { rid } = req.params; // residency id

    try {
        // Check if favorite exists
        const { data: existingFav, error: findError } = await supabase
            .from('favorites')
            .select('*')
            .eq('user_email', email)
            .eq('residency_id', rid)
            .single();

        if (findError && findError.code !== 'PGRST116') throw new Error(findError.message);

        if (existingFav) {
            // Remove from fav
            const { error: deleteError } = await supabase
                .from('favorites')
                .delete()
                .eq('user_email', email)
                .eq('residency_id', rid);

            if (deleteError) throw new Error(deleteError.message);

            res.status(200).send({ message: "Removed from fav" });
        } else {
            // Add to fav
            const { error: insertError } = await supabase
                .from('favorites')
                .insert([{ user_email: email, residency_id: rid }]);

            if (insertError) throw new Error(insertError.message);

            res.status(200).send({ message: "Added to fav" });
        }
    } catch (error) {
        throw new Error(error.message);
    }
});

const getAllFav = asyncHandler(async (req, res) => {
    const { email } = req.body;
    try {
        const { data: favorites, error } = await supabase
            .from('favorites')
            .select('residency_id')
            .eq('user_email', email);

        if (error) throw new Error(error.message);

        const formattedFavs = {
            favResidenciesID: favorites.map(f => f.residency_id)
        };

        res.status(200).send(formattedFavs);
    } catch (error) {
        throw new Error(error.message);
    }
});

export { createUser, bookVisit, getAllBookings, cancelBooking, toFav, getAllFav };