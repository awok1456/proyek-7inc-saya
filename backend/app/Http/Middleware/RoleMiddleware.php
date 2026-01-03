<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class RoleMiddleware
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure  $next
     * @param  string  $role
     * @return mixed
     */
    public function handle(Request $request, Closure $next, $role)
    {
        // Pastikan pengguna sudah login dan perannya cocok (case-sensitive)
        if (!Auth::check() || $request->user()->role !== $role) {
            return response()->json(['message' => 'Unauthorized for this role.'], 403);
        }

        return $next($request);
    }
}
