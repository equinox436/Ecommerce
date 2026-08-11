import { Request, Response, NextFunction } from 'express';
import * as aiService from '../services/ai/ai.service';
import { AppError } from '../utils/errors';

export async function getRecommendations(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const limit = Number(req.query.limit) || 10;
    const data = await aiService.getRecommendations(req.user!._id.toString(), limit);
    res.json(data);
  } catch (err) {
    next(new AppError(503, 'Recommendation service unavailable'));
  }
}

export async function getSimilar(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const limit = Number(req.query.limit) || 10;
    const data = await aiService.getSimilarProducts(String(req.params.productId), limit);
    res.json(data);
  } catch (err) {
    next(new AppError(503, 'Recommendation service unavailable'));
  }
}

export async function getTrending(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const limit = Number(req.query.limit) || 10;
    const data = await aiService.getTrending(limit);
    res.json(data);
  } catch (err) {
    next(new AppError(503, 'Recommendation service unavailable'));
  }
}

export async function getRecentlyViewed(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const limit = Number(req.query.limit) || 10;
    const data = await aiService.getRecentlyViewed(req.user!._id.toString(), limit);
    res.json(data);
  } catch (err) {
    next(new AppError(503, 'Recommendation service unavailable'));
  }
}

export async function chat(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { message, sessionId, budget } = req.body;
    const data = await aiService.chatWithBot(message, sessionId, req.user!._id.toString(), budget);
    res.json(data);
  } catch (err) {
    next(new AppError(503, 'Chatbot service unavailable'));
  }
}

export async function generateContent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const data = await aiService.generateContent(req.body);
    res.json(data);
  } catch (err) {
    next(new AppError(503, 'Content generation service unavailable'));
  }
}

export async function search(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { query, limit } = req.body;
    const data = await aiService.ragSearch(query, limit);
    res.json(data);
  } catch (err) {
    next(new AppError(503, 'RAG service unavailable'));
  }
}

export async function forecast(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const days = Number(req.query.days) || 30;
    const data = await aiService.getForecast(String(req.params.productId), days);
    res.json(data);
  } catch (err) {
    next(new AppError(503, 'Forecasting service unavailable'));
  }
}

export async function imageSearch(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { imageUrl, limit } = req.body;
    const data = await aiService.imageSearch(imageUrl, limit);
    res.json(data);
  } catch (err) {
    next(new AppError(503, 'Image search service unavailable'));
  }
}
