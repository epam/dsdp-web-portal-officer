import React from 'react';

import StandardLayout from 'components/Layouts/Standard';
import { notFoundErrorProps } from 'constants/errorProps';

export default function NotFoundPage() {
  return (
    <StandardLayout title={notFoundErrorProps().componentProps.title} error={notFoundErrorProps()} />
  );
}
