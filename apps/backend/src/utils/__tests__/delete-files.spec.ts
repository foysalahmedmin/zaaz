import { promises as fs } from 'fs';
import path from 'path';
import { deleteFiles } from '../delete-files';

describe('deleteFiles', () => {
  const unlink = jest.spyOn(fs, 'unlink').mockResolvedValue(undefined);
  beforeEach(() => {
    unlink.mockClear();
    jest.spyOn(console, 'log').mockImplementation(() => undefined);
  });
  afterAll(() => jest.restoreAllMocks());

  it.each([
    ['uploads/files/a.txt', undefined],
    ['files/a.txt', undefined],
    ['a.txt', 'files'],
  ])('finds %s in folder %s', async (filePath, folder) => {
    await deleteFiles(filePath, folder);
    expect(unlink).toHaveBeenCalledWith(path.resolve('uploads/files/a.txt'));
  });
});
