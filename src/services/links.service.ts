import { ShortlinkResponseDTO } from "../dto/response/links/shortlink.response.dto";
import { ShortlinksRepo } from "../repositories/shortlinks.repositories";
import { ShortlinkDataType } from "../types/shortlink";
import { cache } from "../utils/cache";
import { ApiError } from "../utils/error-handler";
import { successResponse } from "../utils/success-response";

const SHORTLINK_CACHE_PREFIX = "short_links:shorten_link:";
const SHORTLINK_CACHE_TTL_MS = 5 * 60 * 1000;

export const getOriginalLinkService = async (
  shortenLink: string,
): Promise<ShortlinkResponseDTO> => {
  const cacheKey = `${SHORTLINK_CACHE_PREFIX}${shortenLink}`;
  const cached = cache.get<ShortlinkDataType>(cacheKey);
  if (cached) {
    return successResponse(200, "Original Link fetched successfully", cached);
  }

  const shortlink =
    await ShortlinksRepo.findAndIncrementVisitsByShortenLink(shortenLink);
  if (!shortlink) {
    throw new ApiError(404, "Shortlink not found");
  }

  const data: ShortlinkDataType = {
    id: shortlink.id,
    name: shortlink.name,
    shorten_link: shortlink.shortenLink,
    original_link: shortlink.originalLink,
    visits: shortlink.visits,
  };

  cache.set(cacheKey, data, SHORTLINK_CACHE_TTL_MS);

  return successResponse(200, "Original Link fetched successfully", data);
};
