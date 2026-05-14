import { Box, Card, CardContent, Typography } from '@mui/material';
import type { ReactNode } from 'react';

interface SummaryCardProps {
  title: string;
  value: string;
  helper: string;
  icon: ReactNode;
  color?: string;
}

export default function SummaryCard({ title, value, helper, icon, color = 'primary.main' }: SummaryCardProps) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, alignItems: 'flex-start' }}>
          <Box>
            <Typography color="text.secondary" variant="body2" sx={{ mb: 1 }}>
              {title}
            </Typography>
            <Typography variant="h5">{value}</Typography>
          </Box>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              bgcolor: color,
              color: '#fff',
              display: 'grid',
              placeItems: 'center',
              flex: '0 0 auto',
            }}
          >
            {icon}
          </Box>
        </Box>
        <Typography color="text.secondary" variant="body2" sx={{ mt: 2 }}>
          {helper}
        </Typography>
      </CardContent>
    </Card>
  );
}
