import bcrypt from "bcryptjs";
import { z } from "zod";
import { UserModel, BeneficiaryModel } from "../models/models.js";
import {
  normalizeIndianPhone,
  formatIndianPhone,
  computeInitials,
} from "../utils/seed.js";
import type { Request, Response, NextFunction } from "express";
import { setSessionCookie } from "../services/authService.js";
import { resolveBeneficiaryLocation } from "../services/beneficiaryLocationService.js";
import { SessionUser } from "../utils/jwt.js";

/**
1. User submits registration details
2. Server validates the input
3. Password is hashed with bcrypt
4. User account is saved in mongodb
5. User submits login credentials
6. Server compares the password with the stored hash
7. Server issues a signed access token
8. Client sends the token with protected requests
9. Server verifies the token and loads the current user
10. Authorized request continues to the controller
 */

const loginSchema = z.object({
  role: z.enum(["organizer", "beneficiary"]),
  identifier: z.string().trim().min(1, "Enter your email or phone number."),
  password: z.string().min(6, "Password must be at least 6 characters."),
  keepLoggedIn: z.boolean().optional().default(false),
});

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? "Invalid login details.",
      });
      return;
    }
    const { role, identifier, password, keepLoggedIn } = parsed.data;
    //verify user
    const user =
      role === "organizer"
        ? await UserModel.findOne({
            role: "organizer",
            email: identifier.toLowerCase(),
            active: true,
          })
        : await UserModel.findOne({
            role: "beneficiary",
            phone: normalizeIndianPhone(identifier),
            active: true,
          });

    if (!user) {
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "Invalid credentials." });
      return;
    }
    //return the user/token in a session
    //set up jwt

    const sessionUser: SessionUser = {
      id: user._id.toString(),
      role: user.role,
      name: user.name,
      email: user.email,
      phone: user.phone,
      locality: user.locality,
      title: user.title,
      beneficiaryId: user.beneficiaryId?.toString(),
    };
    setSessionCookie(res, sessionUser, keepLoggedIn);
    res.json({ success: true, user: sessionUser });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Error logging you in. Please try again.",
    });
    console.error("Login Error: ", error);
  }
};

export const logout = (req: Request, res: Response) => {
  res.clearCookie("session", {
    path: "/",
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
};

export const myProfile = (req: Request, res: Response) => {
  res.json({ user: req.user ?? null });
};

const registrationSchema = z.object({
  name: z.string().trim().min(2, "Full name must be at least 2 characters."),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .optional()
    .or(z.literal("")),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => /^[6-9]\d{9}$/.test(normalizeIndianPhone(val)),
      "Enter a valid 10-digit Indian mobile number.",
    ),
  password: z.string().min(6, "Password must be at least 6 characters."),
  gender: z.enum(["Male", "Female"]),
  accommodation: z.enum(["Hostel", "PG", "Flat / room"]),
  stayName: z.string().trim().max(160).optional().default(""),
  locality: z.string().trim().min(2),
  // The suggestion they picked, or the address they typed if they couldn't find it.
  address: z
    .string()
    .trim()
    .min(10, "Enter your building, street and area.")
    .max(300, "Keep the address under 300 characters."),
  addressDetails: z
    .string()
    .trim()
    .min(2, "Enter your flat or room number, floor, or a landmark.")
    .max(200, "Keep these details under 200 characters."),
  // Sent only when they picked a suggestion.
  placeId: z.string().trim().max(200).optional(),
  meals: z
    .array(z.enum(["iftar", "suhoor"]))
    .min(1, "Select at least one meal."),
  iftarMethod: z.enum(["doorstep", "collection"]).default("doorstep"),
  suhoorMethod: z.enum(["doorstep", "collection"]).default("collection"),
  collection: z.string().trim().optional().default("Al-Noor Community Hall"),
  consent: z
    .boolean()
    .refine((v) => v === true, "Please confirm daily meal updates."),
});

export const registerBeneficiary = async (req: Request, res: Response) => {
  try {
    const parsed = registrationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? "Invalid registration data.",
      });
      return;
    }

    const input = parsed.data;
    const phoneNormalized = normalizeIndianPhone(input.phone);
    const email = input.email ? input.email.toLowerCase() : undefined;

    // Phone and email are unique across all users, so don't filter by role.
    // This must run before anything is created.
    const existingUser = await UserModel.findOne({
      $or: [{ phone: phoneNormalized }, ...(email ? [{ email }] : [])],
    });
    if (existingUser) {
      res
        .status(409)
        .json({ error: "This phone number or email is already registered." });
      return;
    }

    const existingBeneficiary = await BeneficiaryModel.findOne({
      phoneNormalized,
    });
    if (existingBeneficiary) {
      res
        .status(409)
        .json({ error: "This phone number is already registered." });
      return;
    }

    const location = await resolveBeneficiaryLocation({
      placeId: input.placeId,
      address: input.address,
    });

    const passwordHash = await bcrypt.hash(input.password, 10);
    const phoneFormatted = formatIndianPhone(phoneNormalized);
    const stayDisplay = input.stayName
      ? `${input.accommodation} · ${input.stayName}`
      : input.accommodation;
    const collectionPointName = input.collection.trim();
    const dateLabel = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      day: "numeric",
      month: "short",
    }).format(new Date());

    const beneficiary = await BeneficiaryModel.create({
      name: input.name,
      initials: computeInitials(input.name),
      phone: phoneFormatted,
      phoneNormalized,
      email: email ?? "",
      gender: input.gender,
      accommodation: input.accommodation,
      stayName: input.stayName,
      stay: stayDisplay,
      locality: input.locality,
      address: input.address,
      addressDetails: input.addressDetails,
      placeId: location.placeId,
      formattedAddress: location.formattedAddress,
      latitude: location.latitude,
      longitude: location.longitude,
      deliveryAreaName: location.deliveryAreaName,
      areaChoser: "App",
      needsReview: location.needsReview,
      reviewReason: location.reviewReason,
      meals: input.meals,
      iftarMethod: input.iftarMethod,
      suhoorMethod: input.suhoorMethod,
      collectionPointName,
      status: "Pending",
      registeredDateLabel: dateLabel,
      consent: input.consent,
    });
    const user = await UserModel.create({
      role: "beneficiary",
      name: input.name,
      phone: phoneNormalized,
      email,
      passwordHash,
      locality: input.locality,
      beneficiaryId: beneficiary._id,
      active: true,
    });

    const sessionUser: SessionUser = {
      id: user._id.toString(),
      role: "beneficiary",
      name: user.name,
      email: user.email,
      phone: user.phone,
      locality: user.locality,
      beneficiaryId: beneficiary._id.toString(),
    };
    setSessionCookie(res, sessionUser);

    res.status(201).json({
      beneficiary: {
        id: beneficiary._id.toString(),
        name: beneficiary.name,
        locality: beneficiary.locality,
        status: beneficiary.status,
      },
      user: sessionUser,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Error registering the beneficiary. Please try again.",
    });
    console.error("Beneficiary Registration Error: ", error);
  }
};


const organizerRegistrationSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters."),
  email: z.string().trim().email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .refine(
      (val) => /^[6-9]\d{9}$/.test(normalizeIndianPhone(val)),
      "Enter a valid 10-digit Indian mobile number.",
    )
    .optional(),
  password: z.string().min(6, "Password must be at least 6 characters."),
  locality: z.string().trim().min(2, "Locality is required."),
  title: z.string().trim().optional(),
});

export const registerOrganizer = async (req: Request, res: Response) => {
  try {
    const parsed = organizerRegistrationSchema.safeParse(req.body);
   
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message ?? "Invalid registration data.",
      });
      return;
    }

    const input = parsed.data;
    const email = input.email.toLowerCase();
    const phone = input.phone ? normalizeIndianPhone(input.phone) : undefined;
    const existing = await UserModel.findOne({
      $or: [{ email }, ...(phone ? [{ phone }] : [])],
    });
    if (existing) {
      res
        .status(409)
        .json({ error: "This phone number or email is already registered." });
      return;
    }

    const passwordHash = await bcrypt.hash(input.password, 10);
    const user = await UserModel.create({
      role: "organizer",
      name: input.name,
      email,
      phone,
      passwordHash,
      locality: input.locality,
      title: input.title,
      active: true,
    });

    const sessionUser: SessionUser = {
      id: user._id.toString(),
      role: "organizer",
      name: user.name,
      email: user.email,
      phone: user.phone,
      locality: user.locality,
      title: user.title,
    };
    setSessionCookie(res, sessionUser);

    res.status(201).json({
      success: true,
      user: sessionUser,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Error registering the organizer. Please try again.",
    });
    console.error("Organizer Registration Error: ", error);
  }
};
