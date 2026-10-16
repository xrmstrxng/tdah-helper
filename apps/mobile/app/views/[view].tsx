import { isAutomaticView } from '@echodump/core';
import { Redirect, useLocalSearchParams } from 'expo-router';
import { AutomaticViewScreen } from '../../src/features/notes/components/automatic-view-screen';

export default function AutomaticViewRoute() {
  const { view } = useLocalSearchParams<{ view: string }>();
  if (!isAutomaticView(view)) return <Redirect href="/browse" />;
  return <AutomaticViewScreen key={view} view={view} />;
}
