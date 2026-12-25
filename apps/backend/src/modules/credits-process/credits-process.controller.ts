import httpStatus from 'http-status';
import catchAsync from '../../utils/catch-async';
import responseFormatter from '../../utils/response-formatter';
import * as CreditsProcessServices from './credits-process.service';

export const creditsProcessStart = catchAsync(async (req, res) => {
  const result = await CreditsProcessServices.creditsProcessStart(req.body);
  responseFormatter(res, {
    status: httpStatus.OK,
    success: true,
    message: 'Credits process started successfully',
    data: result,
  });
});

export const creditsProcessEnd = catchAsync(async (req, res) => {
  const result = await CreditsProcessServices.creditsProcessEnd(req.body);
  responseFormatter(res, {
    status: httpStatus.OK,
    success: true,
    message: 'Credits process ended successfully',
    data: result,
  });
});
