import { NextFunction, Request, Response } from "express";
import {
  bulkCreateParticipantsService,
  createParticipantService,
  getAllParticipantsService,
  getAnnouncementService,
  getMyParticipantsService,
  updateParticipantService,
} from "../services/participants.service";
import { idParamSchema } from "../validations/common.schema";
import {
  AnnouncementQueryDTO,
  ParticipantBulkCreateRequestDTO,
  ParticipantCreateRequestDTO,
  participantQuerySchema,
  participantUpdateSchema,
} from "../validations/participants.schema";

export const getMyParticipantsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const response = await getMyParticipantsService(req.user!);
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const getAllParticipantsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const query = participantQuerySchema.parse(req.query);
    const response = await getAllParticipantsService(query);
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const updateParticipantController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = idParamSchema.parse(req.params);
    const payload = participantUpdateSchema.parse(req.body);
    const response = await updateParticipantService(id, payload);
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const getAnnouncementController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const response = await getAnnouncementService(
      req.query as unknown as AnnouncementQueryDTO,
    );
    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

export const createParticipantController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const response = await createParticipantService(
      req.user!,
      req.body as ParticipantCreateRequestDTO,
    );
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};

export const bulkCreateParticipantsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const response = await bulkCreateParticipantsService(
      req.user!,
      req.body as ParticipantBulkCreateRequestDTO,
    );
    res.status(201).json(response);
  } catch (error) {
    next(error);
  }
};
