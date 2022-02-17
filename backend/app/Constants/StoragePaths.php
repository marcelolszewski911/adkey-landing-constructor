<?php

namespace App\Constants;

enum StoragePaths: string
{
    case FONTS = 'fonts';
    case SITES = 'sites';
    case TEMPLATES = 'templates';
    case TEMPLATES_ARCHIVES = 'templates/archives';
    case IMAGES = 'images';
}

