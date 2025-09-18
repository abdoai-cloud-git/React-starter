
import React from 'react';
import { ICONS } from '../../constants';

const Spinner: React.FC = () => {
  return (
    <div role="status" className="flex justify-center items-center">
        {ICONS.SPINNER}
        <span className="sr-only">Loading...</span>
    </div>
  );
};

export default Spinner;
