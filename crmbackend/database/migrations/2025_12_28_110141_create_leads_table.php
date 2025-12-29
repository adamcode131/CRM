<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     *
     * @return void
     */
    public function up()
    {
        Schema::create('leads', function (Blueprint $table) {
            $table->id();
            $table->string('full_name');
            $table->string('email')->nullable();
            $table->string('phone')->nullable();
            $table->string('plan')->nullable() ; 
            $table->string('where_did_you_hear')->nullable();
            $table->enum('experience_ecommerce' , ['YES','NO'])->nullable();
            $table->string('budget')->nullable() ; 
            $table->string('source')->nullable() ;
            $table->enum('status' , ['NOT_CONTACTED','UNREACHED','CONFIRMED','NOT_INTERESTED','CALL_BACK_LATER','MEETING_CLOSED'])->nullable();
            $table->timestamps();
        }); 
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::dropIfExists('leads');
    }
};
