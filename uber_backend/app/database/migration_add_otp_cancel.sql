-- Migration: Add ride_otp and cancel_reason columns to rides table
-- Run this in the Supabase SQL Editor (Dashboard > SQL Editor > New Query)

ALTER TABLE public.rides ADD COLUMN IF NOT EXISTS ride_otp TEXT;
ALTER TABLE public.rides ADD COLUMN IF NOT EXISTS cancel_reason TEXT;
