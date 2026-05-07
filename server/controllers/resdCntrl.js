import asyncHandler from "express-async-handler";
import { supabase } from "../config/supabaseConfig.js";

export const createResidency = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    price,
    address,
    country,
    city,
    facilities,
    image,
    userEmail,
  } = req.body.data;

  console.log(req.body.data);
  try {
    const { data: residency, error } = await supabase
      .from('residencies')
      .insert([{
        title,
        description,
        price,
        address,
        country,
        city,
        facilities,
        image,
        user_email: userEmail
      }])
      .select()
      .single();

    if (error) {
       // Code 23505 is PostgreSQL's unique violation
      if (error.code === '23505') {
        throw new Error("A residency with address already there");
      }
      throw new Error(error.message);
    }

    res.send({ message: "Residency created successfully", residency });
  } catch (err) {
    throw new Error(err.message);
  }
});

// function to get all the documents/residencies
export const getAllResidencies = asyncHandler(async (req, res) => {
  const { data: residencies, error } = await supabase
    .from('residencies')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);

  res.send(residencies);
});

// function to get a specific document/residency
export const getResidency = asyncHandler(async (req, res) => {
  const { id } = req.params;

  try {
    const { data: residency, error } = await supabase
      .from('residencies')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw new Error(error.message);

    res.send(residency);
  } catch (err) {
    throw new Error(err.message);
  }
});