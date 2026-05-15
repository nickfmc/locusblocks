/**
 * MAW Comparison Chart Block
 *
 * Create comparison charts with colored status indicators
 */

import { registerBlockType } from '@wordpress/blocks';
import edit from './edit';
import save from './save';
import metadata from './block.json';
import './style.scss';
import './editor.scss';

const icon = (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
        <rect x="2" y="4" width="20" height="2" rx="1" fill="#f97316" opacity="0.3" />
        <circle cx="7" cy="10" r="2" fill="#10b981" />
        <circle cx="13" cy="10" r="2" fill="#f59e0b" />
        <circle cx="19" cy="10" r="2" fill="#ef4444" />
        <circle cx="7" cy="16" r="2" fill="#10b981" />
        <circle cx="13" cy="16" r="2" fill="#10b981" />
        <circle cx="19" cy="16" r="2" fill="#f59e0b" />
        <rect x="2" y="19" width="20" height="1" rx="0.5" fill="#f97316" opacity="0.2" />
    </svg>
);

registerBlockType(metadata.name, {
    ...metadata,
    icon: icon,
    edit,
    save,
});
