'use client';

import {useEffect, useState} from 'react';
import {repository, SEED_DATA, type DemoData} from '@/lib/data';

export function useDemoData(): DemoData {
  const [data, setData] = useState<DemoData>(SEED_DATA);

  useEffect(() => {
    let active = true;

    const load = () => {
      void repository.snapshot().then((snapshot) => {
        if (active) setData(snapshot);
      });
    };

    load();
    const unsubscribe = repository.subscribe(load);

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return data;
}
