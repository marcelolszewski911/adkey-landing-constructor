<?php

namespace App\Constants;

enum Disks: string
{
    case TEMP = 'temp';
    case PRIVATE = 'local';
    case PUBLIC = 'public';
}
