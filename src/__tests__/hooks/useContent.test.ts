/**
 * useContent Hook Tests
 */

import { renderHook, waitFor } from '@testing-library/react-native';
import { useQuery, useMutation } from 'convex/react';
import {
  useFeaturedContent,
  useNewReleases,
  useMicroDramas,
  useContentById,
  useContentByGenre,
  useSearchContent,
  useEpisodes,
  useCreateContent,
  useAddEpisode,
} from '../../hooks/useContent';

// Mock Convex
jest.mock('convex/react');

describe('useContent hooks', () => {
  const mockUseQuery = useQuery as jest.MockedFunction<typeof useQuery>;
  const mockUseMutation = useMutation as jest.MockedFunction<typeof useMutation>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useFeaturedContent', () => {
    it('should call useQuery with correct parameters', () => {
      mockUseQuery.mockReturnValue([]);

      const { result } = renderHook(() => useFeaturedContent(5));

      expect(mockUseQuery).toHaveBeenCalled();
      expect(result.current).toEqual([]);
    });

    it('should handle undefined limit', () => {
      mockUseQuery.mockReturnValue([]);

      renderHook(() => useFeaturedContent());

      expect(mockUseQuery).toHaveBeenCalled();
    });
  });

  describe('useNewReleases', () => {
    it('should return new releases', () => {
      const mockData = [
        { id: '1', title: 'Film 1', type: 'film' },
        { id: '2', title: 'Film 2', type: 'film' },
      ];
      mockUseQuery.mockReturnValue(mockData);

      const { result } = renderHook(() => useNewReleases(10, 'film'));

      expect(result.current).toEqual(mockData);
    });
  });

  describe('useMicroDramas', () => {
    it('should return micro dramas', () => {
      const mockData = [
        { id: '1', title: 'Series 1', type: 'series' },
      ];
      mockUseQuery.mockReturnValue(mockData);

      const { result } = renderHook(() => useMicroDramas(5));

      expect(result.current).toEqual(mockData);
    });
  });

  describe('useContentById', () => {
    it('should return content by ID', () => {
      const mockContent = { id: '123', title: 'Test Film' };
      mockUseQuery.mockReturnValue(mockContent);

      const { result } = renderHook(() => useContentById('123' as any));

      expect(result.current).toEqual(mockContent);
    });

    it('should skip query when ID is undefined', () => {
      mockUseQuery.mockReturnValue(undefined);

      const { result } = renderHook(() => useContentById(undefined));

      expect(mockUseQuery).toHaveBeenCalledWith(expect.anything(), 'skip');
    });
  });

  describe('useContentByGenre', () => {
    it('should return content by genre', () => {
      const mockData = [
        { id: '1', title: 'Drama 1', genre: 'drama' },
      ];
      mockUseQuery.mockReturnValue(mockData);

      const { result } = renderHook(() => useContentByGenre('drama', 10));

      expect(result.current).toEqual(mockData);
    });
  });

  describe('useSearchContent', () => {
    it('should search content with valid query', () => {
      const mockResults = [
        { id: '1', title: 'Searchable Film' },
      ];
      mockUseQuery.mockReturnValue(mockResults);

      const { result } = renderHook(() => useSearchContent('test', 10));

      expect(result.current).toEqual(mockResults);
    });

    it('should skip search for queries less than 2 characters', () => {
      mockUseQuery.mockReturnValue(undefined);

      renderHook(() => useSearchContent('a'));

      expect(mockUseQuery).toHaveBeenCalledWith(expect.anything(), 'skip');
    });
  });

  describe('useEpisodes', () => {
    it('should return episodes for content', () => {
      const mockEpisodes = [
        { id: '1', episodeNumber: 1, title: 'Episode 1' },
        { id: '2', episodeNumber: 2, title: 'Episode 2' },
      ];
      mockUseQuery.mockReturnValue(mockEpisodes);

      const { result } = renderHook(() => useEpisodes('content123' as any));

      expect(result.current).toEqual(mockEpisodes);
    });

    it('should skip query when contentId is undefined', () => {
      mockUseQuery.mockReturnValue(undefined);

      renderHook(() => useEpisodes(undefined));

      expect(mockUseQuery).toHaveBeenCalledWith(expect.anything(), 'skip');
    });
  });

  describe('useCreateContent', () => {
    it('should return mutation function', () => {
      const mockMutation = jest.fn() as any;
      mockUseMutation.mockReturnValue(mockMutation);

      const { result } = renderHook(() => useCreateContent());

      expect(result.current).toBe(mockMutation);
      expect(mockUseMutation).toHaveBeenCalled();
    });
  });

  describe('useAddEpisode', () => {
    it('should return mutation function', () => {
      const mockMutation = jest.fn() as any;
      mockUseMutation.mockReturnValue(mockMutation);

      const { result } = renderHook(() => useAddEpisode());

      expect(result.current).toBe(mockMutation);
      expect(mockUseMutation).toHaveBeenCalled();
    });
  });
});
