import { Request, Response }
from 'express';

import * as dashboardService
from './dashboard.service';

export async function getDashboard(
  req: Request,
  res: Response
) {
  try {
    const dashboard =
      await dashboardService
        .getDashboard();

    return res.json(
      dashboard
    );
  } catch (err) {
    console.log(err);

    return res.status(500).json({
      message:
        'Failed to load dashboard',
    });
  }
}