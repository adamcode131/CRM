<?php

use App\Http\Controllers\AdminController;
use App\Models\Lead;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| is assigned the "api" middleware group. Enjoy building your API!
|
*/

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});


Route::post('/admin/login' , [AdminController::class , 'adminlogin']) ; 
Route::post('/admin/create-agent' , [AdminController::class , 'createAgent']) ; 
Route::get('/allleads',[AdminController::class , 'getAllLeads']) ;
Route::get('/agents',[AdminController::class , 'getAllAgents']) ;
// Assign leads to agent
Route::post('/leads/assign', [AdminController::class, 'assignLeads']);
// fetch all the leads from googlesheets

Route::post('/leads/sync', function (Request $request) {

    Lead::updateOrCreate(
        //  UNIQUE IDENTIFIER
        [
            'email'  => $request->email,
            'source' => $request->source,
        ],
        //  DATA TO UPDATE / INSERT
        [
            'full_name'             => $request->full_name,
            'phone'                 => $request->phone,
            'plan'                  => $request->plan,
            'where_did_you_hear'     => $request->where_did_you_hear,
            'experience_ecommerce'  => $request->experience_ecommerce,
            'budget'                => $request->budget,
            'status'                => $request->status ?? 'NOT_CONTACTED',
        ]
    );

    return response()->json([
        'status' => 'ok'
    ]);
});
