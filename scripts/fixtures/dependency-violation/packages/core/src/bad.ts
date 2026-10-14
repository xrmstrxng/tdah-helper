// Fixture: core importing React must fail the dependency rules.
import { useState } from 'react';

export const leaked = useState;
